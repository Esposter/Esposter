import type { CharacterPackFile } from "#src/models/genshinAssets/characterPacks/CharacterPackFile";

import { createMemoryR2BucketClientMap } from "#src/services/cloudflare/createMemoryR2BucketClientMap.test";
import { CHARACTER_PACKS_PREFIX } from "#src/services/genshinAssets/characterPacks/constants";
import { publishCharacterPacks } from "#src/services/genshinAssets/characterPacks/publishCharacterPacks";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { CloudflareEnvironment } from "@esposter/db-schema";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(publishCharacterPacks, () => {
  const heldKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/${TEST_FILENAME}`;
  const droppedKey = `${CHARACTER_PACKS_PREFIX}/${TEST_FILENAME}/dropped`;
  const otherKey = `image-studio/${TEST_FILENAME}`;
  let directory: string;
  let files: CharacterPackFile[];

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "character-packs-"));
    const localPath = join(directory, TEST_FILENAME);
    writeFileSync(localPath, TEST_FILENAME);
    files = [{ avatarId: TEST_FILENAME, key: heldKey, localPath, path: TEST_FILENAME, size: 1 }];
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("uploads every file and deletes the key a pack no longer holds in each environment, leaving other folders", async () => {
    expect.hasAssertions();

    const bucketClientMap = createMemoryR2BucketClientMap();
    const bucketClients = Object.values(bucketClientMap);
    await Promise.all(
      bucketClients.flatMap((bucketClient) => [
        bucketClient.put(droppedKey, Buffer.from("")),
        bucketClient.put(otherKey, Buffer.from("")),
      ]),
    );
    await publishCharacterPacks(files, () => bucketClientMap);

    expect(
      Object.values(CloudflareEnvironment).map((environment) =>
        [...bucketClientMap[environment].store.keys()].toSorted(),
      ),
    ).toStrictEqual([[heldKey, otherKey].toSorted(), [heldKey, otherKey].toSorted()]);
  });
});
