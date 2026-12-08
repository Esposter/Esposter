import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock, HostedAssetObject } from "hosted-assets";

import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { runGit } from "#src/services/shared/runGit";
import { hostedAssetLockSchema } from "hosted-assets";
import { z } from "zod";

// A lock an older revision committed, before each entry named its object by its scope and extension. Each entry was the
// Bare sha256 of a `.json` object stored under its key, which is the name that revision's publish gave the object
const bareLockSchema = z.object({
  indexes: z.record(z.string(), z.hash("sha256")),
  objects: z.record(z.string(), z.hash("sha256")),
});

const toNamedObjects = (bareObjects: Record<string, string>): Record<string, HostedAssetObject> =>
  Object.fromEntries(
    // A prune reads an object's scope, extension and sha256 alone, so the byte count the older shape never held is 0
    Object.entries(bareObjects).map(([key, sha256]) => [key, { bytes: 0, extension: ".json", scope: key, sha256 }]),
  );
// A revision's lock as the prune's history read takes it. The current shape is parsed as it always was, and an older
// Revision in the bare shape is read as the objects it named, so the prune reaches every revision in its window and no
// Revision is skipped. The working tree's lock is never read this way: `readHostedAssetLock` parses it strictly
export const readHistoryLockAt = (product: HostedAssetProduct, revision: string): HostedAssetLock => {
  const json = parseMachineJson(runGit(["show", `${revision}:${product.lockRepositoryPath}`]));
  return z
    .union([
      hostedAssetLockSchema,
      bareLockSchema.transform(({ indexes, objects }) => ({
        indexes: toNamedObjects(indexes),
        objects: toNamedObjects(objects),
      })),
    ])
    .parse(json);
};
