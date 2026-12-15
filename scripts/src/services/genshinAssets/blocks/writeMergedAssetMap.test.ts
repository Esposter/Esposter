import { writeMergedAssetMap } from "#src/services/genshinAssets/blocks/writeMergedAssetMap";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

// A shard's asset map as AnimeStudio writes it, one entry naming the block its source is under the shard's root by the
// Platform's own separators, JSON-escaped as a Windows path's backslashes are
const createShardText = (root: string, name: string): string =>
  [
    "{",
    '  "GameType": "GI",',
    '  "AssetEntries": [',
    "    {",
    `      "Name": "${name}",`,
    `      "Source": ${JSON.stringify(join(root, "00", "1.blk"))},`,
    '      "PathID": 1',
    "    }",
    "  ]",
    "}",
    "",
  ].join("\n");

describe(writeMergedAssetMap, () => {
  let directory: string;

  beforeAll(() => {
    directory = createTempDirectorySync("asset-map-");
  });

  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("merges shard files that are each read when the merge reaches it, not before", async () => {
    expect.hasAssertions();

    const [first, second] = [join(directory, "a.json"), join(directory, "b.json")];
    writeFileSync(first, createShardText(join(directory, "c"), "a"));
    writeFileSync(second, createShardText(join(directory, "d"), "b"));
    const blocksRoot = join(directory, "blocks");
    const output = join(directory, "e.json");
    const source = `      "Source": ${JSON.stringify(join(blocksRoot, "00", "1.blk"))},`;

    await writeMergedAssetMap(
      [
        { path: first, root: join(directory, "c") },
        { path: second, root: join(directory, "d") },
      ],
      blocksRoot,
      output,
    );

    await expect(readFile(output, "utf8")).resolves.toStrictEqual(
      [
        "{",
        '  "GameType": "GI",',
        '  "AssetEntries": [',
        "    {",
        '      "Name": "a",',
        source,
        '      "PathID": 1',
        "    },",
        "    {",
        '      "Name": "b",',
        source,
        '      "PathID": 1',
        "    }",
        "  ]",
        "}",
        "",
      ].join("\n"),
    );
  });
});
