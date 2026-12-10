import { setupIndexFixture } from "#src/services/genshinAssets/shared/setupIndexFixture.test";
import { parseIndexLine } from "#src/services/recreation/animeStudio/parseIndexLine";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { describe, expect, test } from "vitest";

describe(parseIndexLine, () => {
  const options = { indexCommand: "tool map", indexPath: "index.tsv" };

  test("reads a line's name, type, block, path ID and file offset", () => {
    expect.hasAssertions();

    expect(parseIndexLine("a\tTexture2D\t00/00000890.blk\t5392588180762424420\t1", options)).toStrictEqual({
      block: "00/00000890.blk",
      name: "a",
      offset: 1,
      pathId: "5392588180762424420",
      type: "Texture2D",
    });
  });

  test("reads no asset from a line with no block", () => {
    expect.hasAssertions();

    expect(parseIndexLine("d\tMesh\t\t-1\t0", options)).toBeUndefined();
  });
});

describe(readIndexedAssets, () => {
  const FIXTURE_LINES = [
    "a\tTexture2D\t00/00000890.blk\t5392588180762424420\t0",
    "b\tMaterial\t00/00000890.blk\t6735159121891599778\t0",
    "d\tMesh\t\t-1\t0",
    "c\tMesh\t00/00000891.blk\t42\t1",
  ];
  const getIndexPath = setupIndexFixture("index-", FIXTURE_LINES);

  test("keeps only the rows the predicate keeps, in file order", async () => {
    expect.hasAssertions();

    await expect(
      readIndexedAssets(({ type }) => type === "Mesh", { indexCommand: "tool map", indexPath: getIndexPath() }),
    ).resolves.toStrictEqual([{ block: "00/00000891.blk", name: "c", offset: 1, pathId: "42", type: "Mesh" }]);
  });
});
