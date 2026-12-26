import { selectRetiredGroundKeys } from "#src/services/genshinAssets/fit/selectRetiredGroundKeys";
import { describe, expect, test } from "vitest";

describe(selectRetiredGroundKeys, () => {
  test("retires the plateau once the publish stores the last outlined area's piece, a split area's quarters counting as its piece", () => {
    expect.hasAssertions();

    expect(
      selectRetiredGroundKeys({
        areaIds: ["b", "c"],
        lockKeys: ["ground/a", "ground/a/b/0", "ground/a/b/1"],
        publishedKeys: ["ground/a/c"],
        region: "a",
      }),
    ).toStrictEqual(["ground/a"]);
  });

  test("an area published whole retires its older quarters, and one published in quarters its older whole", () => {
    expect.hasAssertions();

    expect(
      selectRetiredGroundKeys({
        areaIds: ["b", "bc", "d"],
        lockKeys: ["ground/a/b/0", "ground/a/b/1/2", "ground/a/bc", "ground/a/d", "ground/e/b"],
        publishedKeys: ["ground/a/b", "ground/a/d/0", "ground/a/d/1"],
        region: "a",
      }),
    ).toStrictEqual(["ground/a/b/0", "ground/a/b/1/2", "ground/a/d"]);
  });

  test("keeps the plateau while an outlined area has no piece in the lock after the publish", () => {
    expect.hasAssertions();

    expect(
      selectRetiredGroundKeys({
        areaIds: ["b", "c"],
        lockKeys: ["ground/a"],
        publishedKeys: ["ground/a/b"],
        region: "a",
      }),
    ).toStrictEqual([]);
  });

  test("keeps the plateau when the publish stores no piece of its region", () => {
    expect.hasAssertions();

    expect(
      selectRetiredGroundKeys({
        areaIds: ["b"],
        lockKeys: ["ground/a", "ground/a/b", "ground/d/b"],
        publishedKeys: ["ground/d/b"],
        region: "a",
      }),
    ).toStrictEqual([]);
  });

  test("keeps the plateau when the region outlines no area, so no piece could stand in its place", () => {
    expect.hasAssertions();

    expect(
      selectRetiredGroundKeys({ areaIds: [], lockKeys: ["ground/a"], publishedKeys: ["ground/a/b"], region: "a" }),
    ).toStrictEqual([]);
  });
});
