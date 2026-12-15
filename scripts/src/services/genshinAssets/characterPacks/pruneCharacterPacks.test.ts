import type { CharacterPackFile } from "#src/models/genshinAssets/characterPacks/CharacterPackFile";

import { createMemoryR2BucketClientMap } from "#src/services/cloudflare/createMemoryR2BucketClientMap.test";
import { CHARACTER_PACKS_PREFIX } from "#src/services/genshinAssets/characterPacks/constants";
import { pruneCharacterPacks } from "#src/services/genshinAssets/characterPacks/pruneCharacterPacks";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { CloudflareEnvironment } from "@esposter/db-schema";
import { describe, expect, test } from "vitest";

describe(pruneCharacterPacks, () => {
  const heldKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/${TEST_FILENAME}`;
  const droppedKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/dropped`;
  const otherKey = `image-studio/${TEST_FILENAME}`;
  const files: CharacterPackFile[] = [
    { avatarId: TEST_FILENAME, key: heldKey, localPath: "", path: TEST_FILENAME, size: 1 },
  ];

  test("deletes the key a pack no longer holds in each environment, leaving held keys and other folders", async () => {
    expect.hasAssertions();

    const bucketClientMap = createMemoryR2BucketClientMap();
    await Promise.all(
      Object.values(bucketClientMap).flatMap((bucketClient) => [
        bucketClient.put(heldKey, Buffer.from("")),
        bucketClient.put(droppedKey, Buffer.from("")),
        bucketClient.put(otherKey, Buffer.from("")),
      ]),
    );
    await pruneCharacterPacks(files, () => bucketClientMap);

    expect(
      Object.values(CloudflareEnvironment).map((environment) =>
        [...bucketClientMap[environment].store.keys()].toSorted(),
      ),
    ).toStrictEqual([[heldKey, otherKey].toSorted(), [heldKey, otherKey].toSorted()]);
  });
});
