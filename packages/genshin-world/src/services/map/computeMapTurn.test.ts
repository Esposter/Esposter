import { computeMapTurn } from "#src/services/map/computeMapTurn";
import { projectMapPoint } from "#src/services/map/projectMapPoint";
import { MathUtils } from "three";
import { describe, expect, test } from "vitest";

describe(computeMapTurn, () => {
  test.each([0, Math.PI / 2, -Math.PI / 4])("a heading of %s points where its step lands on the map", (yaw) => {
    expect.hasAssertions();

    // A heading's step over the ground, as the follow camera looks along it
    const { x, y } = projectMapPoint({ x: -Math.sin(yaw), z: -Math.cos(yaw) }, { x: 0, z: 0 });
    const turn = MathUtils.degToRad(computeMapTurn(yaw));

    expect(Math.sin(turn)).toBeCloseTo(x);
    expect(-Math.cos(turn)).toBeCloseTo(y);
  });
});
