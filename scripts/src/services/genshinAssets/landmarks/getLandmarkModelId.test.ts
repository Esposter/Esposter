import { getLandmarkModelId } from "#src/services/genshinAssets/landmarks/getLandmarkModelId";
import { LandmarkModelId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

describe(getLandmarkModelId, () => {
  test("a scene point's gadget is drawn as its prefab's model, and one the map does not know is an error", () => {
    expect.hasAssertions();

    expect(getLandmarkModelId(70110002)).toBe(LandmarkModelId.Waypoint);
    expect(() => getLandmarkModelId(0)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 0, is a scene point's gadget with no landmark model]`,
    );
  });
});
