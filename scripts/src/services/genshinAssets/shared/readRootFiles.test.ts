import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readRootFiles } from "#src/services/genshinAssets/shared/readRootFiles";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";

describe(readRootFiles, () => {
  const BLOCK = "00/00000001.blk";
  const ROOT_FILE = "cab-a";
  const OTHER_FILE = "cab-b";
  const name = "Name";
  const pathId = "1";
  const getRoot = setupTemporaryRoot("root-files-");

  beforeEach(async () => {
    const directory = join(getRoot(), "00000001", AssetType.GameObject);
    await Promise.all([ROOT_FILE, OTHER_FILE].map((file) => mkdir(join(directory, file), { recursive: true })));
    await writeFile(join(directory, ROOT_FILE, "name.json"), "");
    await writeFile(join(directory, OTHER_FILE, "other.json"), "");
  });

  test("the files holding a dump of a root's name are the ones read", async () => {
    expect.hasAssertions();

    await expect(readRootFiles(getRoot(), [{ block: BLOCK, name, pathId }])).resolves.toStrictEqual(
      new Set([ROOT_FILE]),
    );
  });

  test("a root no dump is named after takes every file of its block", async () => {
    expect.hasAssertions();

    await expect(readRootFiles(getRoot(), [{ block: BLOCK, name: "a:b", pathId }])).resolves.toStrictEqual(
      new Set([OTHER_FILE, ROOT_FILE]),
    );
  });
});
