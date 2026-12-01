import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { createStatue } from "#src/services/shared/createStatue.test";
import { describe, expect, test } from "vitest";

describe(computeJumpPose, () => {
  test("a jump lands at the game's arrival point", () => {
    expect.hasAssertions();

    const landmark = {
      ...createStatue("", 0),
      arrival: { heightOffset: 2, position: { x: 30, z: -40 }, rotation: Math.PI / 2 },
      heightOffset: 1,
    };

    expect(computeJumpPose(landmark)).toStrictEqual({ heightOffset: 2, point: { x: 30, z: -40 }, yaw: Math.PI / 2 });
  });
});
