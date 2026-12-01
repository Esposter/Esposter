import {
  SIGHT_TRAIL_FADE,
  SIGHT_TRAIL_LIFT,
  SIGHT_TRAIL_STEP,
  SIGHT_TRAIL_WIDTH,
} from "#src/services/elementalSight/constants";
import { createRibbon } from "#src/services/elementalSight/createRibbon.test";
import { createSight } from "#src/services/elementalSight/createSight.test";
import { getGroundHeight } from "#src/services/elementalSight/getGroundHeight.test";
import { writeSightTrails } from "#src/services/elementalSight/writeSightTrails";
import { describe, expect, test } from "vitest";

describe(writeSightTrails, () => {
  const ORIGIN = { x: 0, z: 0 };
  const COURT = { x: 0, z: 2 * SIGHT_TRAIL_STEP };
  const HALF_WIDTH = SIGHT_TRAIL_WIDTH / 2;
  const SIGHT_ON = createSight(0);
  const SIGHT_OFF = { ...SIGHT_ON, isOn: false };

  test("a seelie's court draws a trail while the sight is on", () => {
    expect.hasAssertions();

    const ribbon = createRibbon();

    expect(writeSightTrails(ribbon, SIGHT_ON, ORIGIN, [COURT], getGroundHeight)).toBe(6 * 2);
    // The trail is three points, each a pair of vertices across it at its width and lifted off the ground
    expect(ribbon.positions.slice(0, 18)).toStrictEqual(
      new Float32Array([
        -HALF_WIDTH,
        SIGHT_TRAIL_LIFT,
        0,
        HALF_WIDTH,
        SIGHT_TRAIL_LIFT,
        0,
        -HALF_WIDTH,
        1 + SIGHT_TRAIL_LIFT,
        1,
        HALF_WIDTH,
        1 + SIGHT_TRAIL_LIFT,
        1,
        -HALF_WIDTH,
        COURT.z + SIGHT_TRAIL_LIFT,
        COURT.z,
        HALF_WIDTH,
        COURT.z + SIGHT_TRAIL_LIFT,
        COURT.z,
      ]),
    );
  });

  test("no trail is drawn while the sight is off", () => {
    expect.hasAssertions();

    expect(writeSightTrails(createRibbon(), SIGHT_OFF, ORIGIN, [COURT], getGroundHeight)).toBe(0);
  });

  test("a trail stays bright while the sight mutes the scene", () => {
    expect.hasAssertions();

    const ribbon = createRibbon();
    writeSightTrails(ribbon, SIGHT_ON, ORIGIN, [COURT], getGroundHeight);

    expect(ribbon.colors.slice(0, 6)).toStrictEqual(new Float32Array(6).fill(1));
  });

  test("a trail fades toward its end", () => {
    expect.hasAssertions();

    const ribbon = createRibbon();
    writeSightTrails(ribbon, SIGHT_ON, ORIGIN, [COURT], getGroundHeight);

    expect(ribbon.colors.slice(12, 18)).toStrictEqual(new Float32Array(6).fill(1 - SIGHT_TRAIL_FADE));
  });
});
