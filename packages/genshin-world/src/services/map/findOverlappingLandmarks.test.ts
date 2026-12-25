import { findOverlappingLandmarks } from "#src/services/map/findOverlappingLandmarks";
import { createStatue } from "#src/services/shared/createStatue.test";
import { describe, expect, test } from "vitest";

describe(findOverlappingLandmarks, () => {
  test("the landmarks nearer than a mark is wide are found, nearest first", () => {
    expect.hasAssertions();

    const pressed = createStatue("a", 0);
    const landmarks = [createStatue("b", 1.5), createStatue("c", 2), createStatue("d", 1), pressed];

    expect(findOverlappingLandmarks(pressed, landmarks, 1).map(({ id }) => id)).toStrictEqual(["a", "d", "b"]);
  });
});
