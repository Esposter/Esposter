import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { BlueprintEntry } from "#shared/models/resource/blueprint/BlueprintEntry";
import type { BlueprintResource } from "#shared/models/resource/blueprint/BlueprintResource";
import type { ResourceInResource } from "@esposter/db-schema";

import { getBlueprintEntryKeys } from "#server/services/blueprint/getBlueprintEntryKeys";
import { getInvalidBlueprintError } from "#server/services/blueprint/getInvalidBlueprintError";
import { rewriteIdsToAliases } from "#server/services/blueprint/rewriteIdsToAliases";
import { createResourceRow } from "#server/services/resource/createResourceRow";
import { readResourceContent } from "#server/services/resource/readResourceContent";
import { saveResourceContent } from "#server/services/resource/saveResourceContent";
import { withResourceRollback } from "#server/services/resource/withResourceRollback";
import { buildBlueprintEntryToken } from "#shared/services/resource/blueprint/buildBlueprintEntryToken";
import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { inJsonArray } from "@esposter/db";
import { DatabaseEntityType, resourcesInResource, ResourceType } from "@esposter/db-schema";
import { NotFoundError, takeOne } from "@esposter/shared";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";

// Reads each selected resource's working content (owner-gated), rewrites every cross-resource id between
// The selection to a `{{entry:key}}` alias, and writes the set into a new Blueprint resource. Captured
// Content is a copy: later edits to the source resources never change the blueprint
export const captureBlueprint = async (
  ctx: AuthedContext,
  ids: ResourceInResource["id"][],
  name: string,
): Promise<ResourceInResource> => {
  const ownedResources = await ctx.db
    .select()
    .from(resourcesInResource)
    .where(and(inJsonArray(resourcesInResource.id, ids), eq(resourcesInResource.userId, ctx.user.id)));
  // Every id must be the caller's own resource — otherwise capture would read content across accounts
  if (ownedResources.length !== ids.length) throw new TRPCError({ code: "FORBIDDEN" });
  // A binned resource is still the caller's own, so it is bad input rather than an authorization failure:
  // The fix is restoring it, which a blanket FORBIDDEN would never tell them
  const deletedResource = ownedResources.find(({ deletedAt }) => deletedAt !== null);
  if (deletedResource) throw getInvalidBlueprintError(`cannot capture deleted resource ${deletedResource.name}`);
  // The caller's selection order drives key derivation, so a given selection always captures identically
  const resourceMap = new Map(ownedResources.map((resource) => [resource.id, resource]));
  const orderedResources = ids.map((id) => {
    const resource = resourceMap.get(id);
    // The ownership check above already proved every id is present, so this only narrows the map read — it
    // Is deliberately not a second authorization gate that weakening that check could silently pass
    if (!resource) throw new NotFoundError(DatabaseEntityType.Resource, id);
    return resource;
  });
  const keys = getBlueprintEntryKeys(orderedResources.map(({ name: resourceName }) => resourceName));
  const captures = orderedResources.map((resource, index) => ({ key: takeOne(keys, index), resource }));
  const idAliasMap = new Map(captures.map(({ key, resource }) => [resource.id, buildBlueprintEntryToken(key)]));
  const entries = await Promise.all(
    captures.map(async ({ key, resource }): Promise<BlueprintEntry> => {
      // A resource whose content blob was never written captures as an entry with no content, which deploys
      // To a resource with no content blob — the same state the source is in. Standing an empty object in
      // Instead would poison the whole manifest, since most types' schemas reject one and a single
      // Unparseable entry rejects every deploy
      const content = await readResourceContent(
        ResourceDefinitionMap[resource.resourceType].contentSchema,
        resource.id,
      );
      return {
        content: rewriteIdsToAliases({ content, type: resource.resourceType }, idAliasMap),
        key,
        name: resource.name,
        type: resource.resourceType,
      };
    }),
  );
  const manifest: BlueprintResource = { entries, parameters: [] };
  const newBlueprint = await createResourceRow(ctx, { name, resourceType: ResourceType.Blueprint });
  // The capture is a content write like any other, so it goes through the one path that emits the save event,
  // Records the activity and runs the type's after-save hook. Blueprint registers no hook today; routing it here
  // Is what stops that from mattering the day it does. No resourceActivityType: createResourceRow already opened the
  // Trail with its Created entry
  // The manifest is the blueprint's entire content, so never leave a row pointing at a manifest that
  // Does not exist — nor, when the upload failed after committing, a manifest blob no row can reach
  await withResourceRollback(ctx, [newBlueprint.id], async () => {
    await saveResourceContent(ctx, { content: manifest, resource: newBlueprint });
  });
  return newBlueprint;
};
