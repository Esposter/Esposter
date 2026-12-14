import { getDb } from "#src/services/shared/getDb";
import { RESOURCE_ASSET_BLOB_NAME_REGEX } from "#src/services/storage/constants";
import { readReferencedAssetHashes } from "@esposter/db";
import { MAX_CONCURRENT_BLOB_COPIES } from "@esposter/db-schema";
import { settleAll, takeOne } from "@esposter/shared";

// A resource asset judged unreferenced can be named again before its deletion is delivered, by a row that does not
// Touch its object, such as an undo. Such a blob is kept. Each resource's rows are read once for all of its blobs
export const dropBlobNamesReferenced = async (blobNames: string[]): Promise<string[]> => {
  const assetBlobs = blobNames.flatMap((blobName) => {
    const nameMatch = RESOURCE_ASSET_BLOB_NAME_REGEX.exec(blobName);
    return nameMatch ? [{ assetHash: takeOne(nameMatch, 1), blobName, resourceId: takeOne(blobName.split("/")) }] : [];
  });
  const db = getDb();
  const resourceAssetHashes = await settleAll(
    Array.from(new Set(assetBlobs.map(({ resourceId }) => resourceId)), (resourceId) => async () => ({
      assetHashes: await readReferencedAssetHashes(db, resourceId),
      resourceId,
    })),
    MAX_CONCURRENT_BLOB_COPIES,
  );
  const resourceIdAssetHashesMap = new Map(
    resourceAssetHashes.map(({ assetHashes, resourceId }) => [resourceId, assetHashes] as const),
  );
  const referencedBlobNames = new Set(
    assetBlobs
      .filter(({ assetHash, resourceId }) => Boolean(resourceIdAssetHashesMap.get(resourceId)?.has(assetHash)))
      .map(({ blobName }) => blobName),
  );
  return blobNames.filter((blobName) => !referencedBlobNames.has(blobName));
};
