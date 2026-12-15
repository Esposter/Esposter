import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { CharacterPackFile } from "#src/models/genshinAssets/characterPacks/CharacterPackFile";
import type { CloudflareEnvironment } from "@esposter/db-schema";

import { CHARACTER_PACKS_PREFIX } from "#src/services/genshinAssets/characterPacks/constants";
import { settleAll } from "@esposter/shared";

// A key under the packs' folder that the packs no longer hold is deleted from every environment's bucket. It runs after
// The index that stops naming the key is committed, so no account lists a file it no longer holds
export const pruneCharacterPacks = async (
  files: CharacterPackFile[],
  createBucketClientMap: () => Record<CloudflareEnvironment, R2BucketClient>,
): Promise<void> => {
  const heldKeys = new Set(files.map(({ key }) => key));
  await Promise.all(
    Object.values(createBucketClientMap()).map(async (bucketClient) => {
      const droppedKeys = (await bucketClient.list(`${CHARACTER_PACKS_PREFIX}/`))
        .map(({ key }) => key)
        .filter((key) => !heldKeys.has(key));
      await settleAll(droppedKeys.map((key) => () => bucketClient.delete(key)));
    }),
  );
};
