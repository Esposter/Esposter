import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { dumpBlockLayouts } from "#src/services/genshinAssets/shared/dumpBlockLayouts";
import { exportBlockBySource } from "#src/services/genshinAssets/shared/exportBlockBySource";
import { getLayoutStoreDirectory } from "#src/services/genshinAssets/shared/getLayoutStoreDirectory";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/shared/exportBlockBySource"));
vi.mock(import("#src/services/genshinAssets/shared/getLayoutStoreDirectory"));

describe(dumpBlockLayouts, () => {
  const block = "00/1.blk";
  const blockName = "1";
  const refusedBlock = "00/2.blk";
  let root: string;
  let layoutDirectory: string;
  let storeDirectory: string;

  beforeEach(() => {
    root = createTempDirectorySync("dump-block-layouts-");
    layoutDirectory = join(root, "layout");
    storeDirectory = join(root, "store");
    mkdirSync(layoutDirectory);
    vi.mocked(getLayoutStoreDirectory).mockResolvedValue(storeDirectory);
    vi.mocked(exportBlockBySource).mockImplementation((path, type, _exportType, directory) => {
      if (path === refusedBlock) return Promise.reject(new Error(path));
      writeFileSync(join(directory, basename(path, ".blk"), type), "");
      return Promise.resolve();
    });
  });

  afterEach(() => {
    vi.mocked(exportBlockBySource).mockReset();
    vi.mocked(getLayoutStoreDirectory).mockReset();
    rmSync(root, { force: true, recursive: true });
  });

  test("a block the store holds is linked and never dumped again, and outlives the layout it is linked in", async () => {
    expect.hasAssertions();

    await dumpBlockLayouts([block], layoutDirectory);
    const dumpCount = vi.mocked(exportBlockBySource).mock.calls.length;
    await rm(layoutDirectory, { recursive: true });
    mkdirSync(layoutDirectory);
    await dumpBlockLayouts([block, block], layoutDirectory);

    expect(exportBlockBySource).toHaveBeenCalledTimes(dumpCount);
    expect(readFileSync(join(layoutDirectory, blockName, AssetType.Transform), "utf8")).toBe("");
  });

  test("a run that fails keeps the blocks it finished and nothing of the one it did not", async () => {
    expect.hasAssertions();

    await expect(dumpBlockLayouts([block, refusedBlock], layoutDirectory)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: 00/2.blk]`,
    );

    expect(readdirSync(storeDirectory)).toStrictEqual([blockName]);
    expect(existsSync(join(layoutDirectory, basename(refusedBlock, ".blk")))).toBe(false);
    expect(readdirSync(root).toSorted()).toStrictEqual(["layout", "store"]);
  });
});
