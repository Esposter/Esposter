import { linkBlockFiles } from "#src/services/genshinAssets/blocks/linkBlockFiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, readFile, readlink, rename, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { describe, expect, test } from "vitest";

describe(linkBlockFiles, () => {
  const getRoot = setupTemporaryRoot("block-links-");

  test("a block link resolves under another data root", async () => {
    expect.hasAssertions();

    const original = join(getRoot(), "original");
    const moved = join(getRoot(), "moved");
    const source = join(original, "blocks");
    const destination = join(original, "shard", "blocks");
    const contents = "block";
    await mkdir(source, { recursive: true });
    await writeFile(join(source, TEST_FILENAME), contents);

    await linkBlockFiles([{ path: TEST_FILENAME, size: contents.length }], source, destination);
    const target = await readlink(join(destination, TEST_FILENAME));
    await rename(original, moved);

    expect(target).toBe(relative(destination, join(source, TEST_FILENAME)));
    await expect(readFile(join(moved, "shard", "blocks", TEST_FILENAME), "utf8")).resolves.toBe(contents);
  });
});
