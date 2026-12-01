import { MAP_CENTRE } from "#src/services/map/constants.test";
import { projectMapPoint } from "#src/services/map/projectMapPoint";
import { unprojectMapPoint } from "#src/services/map/unprojectMapPoint";
import { describe, expect, test } from "vitest";

describe(unprojectMapPoint, () => {
  test("turns a place on the map back into the catalogue point it was drawn from", () => {
    expect.hasAssertions();

    const point = { x: MAP_CENTRE.x + 37.5, z: MAP_CENTRE.z - 12.25 };

    expect(unprojectMapPoint(projectMapPoint(point, MAP_CENTRE), MAP_CENTRE)).toStrictEqual(point);
  });

  test("turns a click above the centre into a point with more x, and one to its right into more z", () => {
    expect.hasAssertions();

    expect({
      above: unprojectMapPoint({ x: 0, y: -10 }, MAP_CENTRE),
      right: unprojectMapPoint({ x: 10, y: 0 }, MAP_CENTRE),
    }).toStrictEqual({
      above: { x: MAP_CENTRE.x + 10, z: MAP_CENTRE.z },
      right: { x: MAP_CENTRE.x, z: MAP_CENTRE.z + 10 },
    });
  });
});
