import type { CharacterPackFile } from "#src/models/genshinAssets/characterPacks/CharacterPackFile";

import { createMemoryR2BucketClientMap } from "#src/services/cloudflare/createMemoryR2BucketClientMap.test";
import { CHARACTER_PACKS_PREFIX } from "#src/services/genshinAssets/characterPacks/constants";
import { publishCharacterPacks } from "#src/services/genshinAssets/characterPacks/publishCharacterPacks";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { CloudflareEnvironment } from "@esposter/db-schema";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";

describe(publishCharacterPacks, () => {
  const heldKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/${TEST_FILENAME}`;
  const droppedKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/dropped`;
  const otherKey = `image-studio/${TEST_FILENAME}`;
  const getDirectory = setupTemporaryRoot("character-packs-");
  let files: CharacterPackFile[];

  beforeEach(() => {
    const localPath = join(getDirectory(), TEST_FILENAME);
    writeFileSync(localPath, TEST_FILENAME);
    files = [{ avatarId: TEST_FILENAME, key: heldKey, localPath, path: TEST_FILENAME, size: 1 }];
  });

  // The upload leaves a dropped key in place: the index still names it until the publish that drops it has committed
  test("uploads every file to each environment and leaves the keys it does not upload in place", async () => {
    expect.hasAssertions();

    const environmentBucketClientMap = createMemoryR2BucketClientMap();
    const bucketClients = Object.values(environmentBucketClientMap);
    await Promise.all(
      bucketClients.flatMap((bucketClient) => [
        bucketClient.put(droppedKey, Buffer.from("")),
        bucketClient.put(otherKey, Buffer.from("")),
      ]),
    );
    await publishCharacterPacks(files, () => environmentBucketClientMap);

    expect(
      Object.values(CloudflareEnvironment).map((environment) =>
        [...environmentBucketClientMap[environment].store.keys()].toSorted(),
      ),
    ).toStrictEqual([[droppedKey, heldKey, otherKey].toSorted(), [droppedKey, heldKey, otherKey].toSorted()]);
  });
});
