/* oxlint-disable sequential-loops/no-await-in-loop -- Order is the contract: the archive takes one entry at a time, so
   each resource's entries stay in order; Bounded concurrency: each asset's body streams into the archive as it is read,
   so one asset is held at a time */
import type { UserDataArchive } from "#src/models/user/UserDataArchive";
import type { UserInAuth } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { getBucket } from "#src/services/storage/getBucket";
import { getContentBlobName, getLivePublicationWhere, readJsonBlob } from "@esposter/db";
import {
  FILES_DIRECTORY_SEGMENT,
  getResourceFileBlobName,
  resourcePublicationsInResource,
  StorageBucket,
} from "@esposter/db-schema";
import { eq } from "drizzle-orm";

// Each resource the person owns is written as its record, its working copy and the assets that copy embeds.
// Its publication, when it is published, and the links it holds are written too.
// The record is the fields the person wrote and the time it was created.
// The hashes, sizes and revision counters are the store's bookkeeping, and no update or delete time is the person's.
// A resource they only work on belongs to its owner, so it is not read here
export const writeResourceEntries = async (archive: UserDataArchive, userId: UserInAuth["id"]): Promise<void> => {
  const resources = await getDb().query.resourcesInResource.findMany({
    columns: { createdAt: true, id: true, name: true, resourceType: true, tags: true },
    where: { userId: { eq: userId } },
  });
  const bucket = getBucket(StorageBucket.ResourceAssets);
  for (const resource of resources) {
    const entryDirectory = `resources/${resource.id}`;
    await archive.addJsonEntry(`${entryDirectory}/resource.json`, resource);
    const [[resourcePublication], resourceLinks, content, resourceWorkingAssets] = await Promise.all([
      getDb()
        .select({
          createdAt: resourcePublicationsInResource.createdAt,
          publishedAt: resourcePublicationsInResource.publishedAt,
          publishedContentVersion: resourcePublicationsInResource.publishedContentVersion,
          publishVersion: resourcePublicationsInResource.publishVersion,
        })
        .from(resourcePublicationsInResource)
        .where(getLivePublicationWhere(eq(resourcePublicationsInResource.resourceId, resource.id)))
        .limit(1),
      getDb().query.resourceLinksInResource.findMany({
        columns: { resourceLinkType: true, sourceId: true, targetId: true },
        where: { sourceId: { eq: resource.id } },
      }),
      readJsonBlob(bucket, getContentBlobName(resource.id)),
      getDb().query.resourceWorkingAssetsInResource.findMany({
        columns: { assetHash: true },
        where: { resourceId: { eq: resource.id } },
      }),
    ]);
    if (resourcePublication) await archive.addJsonEntry(`${entryDirectory}/publications.json`, resourcePublication);
    if (resourceLinks.length > 0) await archive.addJsonEntry(`${entryDirectory}/links.json`, resourceLinks);
    if (content) await archive.addEntry(`${entryDirectory}/content.json`, content);
    for (const { assetHash } of resourceWorkingAssets) {
      // A save keeps a reference to an asset that was never uploaded as the owner's data, so such a reference has no
      // Bytes to archive and no entry, where every other missing blob fails the export
      const resourceFileBlobName = getResourceFileBlobName(resource.id, assetHash);
      const blobObject = await bucket.get(resourceFileBlobName);
      if (blobObject)
        await archive.addEntry(`${entryDirectory}/${FILES_DIRECTORY_SEGMENT}/${assetHash}`, blobObject.body);
    }
  }
};
