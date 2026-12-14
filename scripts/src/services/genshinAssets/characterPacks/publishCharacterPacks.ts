import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { CharacterPackFile } from "#src/models/genshinAssets/characterPacks/CharacterPackFile";
import type { CloudflareEnvironment } from "@esposter/db-schema";

import { CHARACTER_PACKS_PREFIX } from "#src/services/genshinAssets/characterPacks/constants";
import { settleAll } from "@esposter/shared";
import { openAsBlob } from "node:fs";

// Every file uploads to every environment's bucket over the key it publishes under, replacing what the bucket holds
// There, so A rerun publishes whatever the packs now hold. Caches revalidate, since a rerun replaces a file in place.
// A key under the packs' folder that the packs no longer hold is deleted once every file is up, so a file a pack drops
// Leaves with the publish that drops it
export const publishCharacterPacks = async (
  files: CharacterPackFile[],
  createBucketClientMap: () => Record<CloudflareEnvironment, R2BucketClient>,
): Promise<void> => {
  const heldKeys = new Set(files.map(({ key }) => key));
  await Promise.all(
    Object.values(createBucketClientMap()).map(async (bucketClient) => {
      await settleAll(
        files.map(({ key, localPath }) => async () => {
          await bucketClient.put(key, await openAsBlob(localPath), { cacheControl: "no-cache" });
        }),
      );
      const droppedKeys = (await bucketClient.list(`${CHARACTER_PACKS_PREFIX}/`))
        .map(({ key }) => key)
        .filter((key) => !heldKeys.has(key));
      await settleAll(droppedKeys.map((key) => () => bucketClient.delete(key)));
    }),
  );
};
