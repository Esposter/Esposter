import { MAP_CENTRE } from "#src/services/map/constants.test";
import { projectMapPoint } from "#src/services/map/projectMapPoint";
import { describe, expect, test } from "vitest";

describe(projectMapPoint, () => {
  test("places a point with more x than the centre above it, and more z to its right", () => {
    expect.hasAssertions();

    expect({
      above: projectMapPoint({ x: MAP_CENTRE.x + 10, z: MAP_CENTRE.z }, MAP_CENTRE),
      right: projectMapPoint({ x: MAP_CENTRE.x, z: MAP_CENTRE.z + 10 }, MAP_CENTRE),
    }).toStrictEqual({ above: { x: 0, y: -10 }, right: { x: 10, y: 0 } });
  });
});
