import { writeMergedAssetMap } from "#src/services/genshinAssets/blocks/writeMergedAssetMap";
import { writeAssetIndex } from "#src/services/genshinAssets/shared/writeAssetIndex";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const createMap = (source: string): string =>
  [
    "{",
    '  "AssetEntries": [',
    "    {",
    '      "Name": "asset",',
    '      "Type": "Mesh",',
    `      "Source": ${JSON.stringify(source)},`,
    '      "PathID": 1,',
    '      "Offset": 0',
    "    }",
    "  ]",
    "}",
  ].join("\n");

describe(writeAssetIndex, () => {
  const getRoot = setupTemporaryRoot("asset-index-");

  test("a copied asset map rebuilds the index", async () => {
    expect.hasAssertions();

    const original = join(getRoot(), "original");
    const moved = join(getRoot(), "moved");
    const shard = join(getRoot(), "shard.json");
    const shardBlocks = join(getRoot(), "shard", "blocks");
    const map = "map.json";
    const index = join(moved, "index.tsv");
    await mkdir(original);
    await writeFile(shard, createMap(join(shardBlocks, "00", "1.blk")));
    await writeMergedAssetMap([{ path: shard, root: shardBlocks }], join(original, map));
    await rename(original, moved);
    const count = await writeAssetIndex(join(moved, map), index);
    const contents = await readFile(index, "utf8");

    expect(count).toBe(1);
    expect(contents).toBe("asset\tMesh\t00/1.blk\t1\t0\n");
  });

  test("an unsupported source leaves the current index intact", async () => {
    expect.hasAssertions();

    const blocks = join(getRoot(), "blocks");
    const map = join(getRoot(), "map.json");
    const index = join(getRoot(), "index.tsv");
    const previousIndex = "asset\tMesh\t00/1.blk\t1\t0\n";
    await writeFile(map, createMap(join(blocks, "00", "1.blk")));
    await writeFile(index, previousIndex);

    await expect(writeAssetIndex(map, index)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ${map}, contains a source outside the portable blocks format; regenerate it with genshin:assets map]`,
    );
    await expect(readFile(index, "utf8")).resolves.toBe(previousIndex);
  });
});
