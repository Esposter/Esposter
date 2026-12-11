import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";

import { getCritterStandInPlaces } from "#src/services/wildlife/getCritterStandInPlaces";
import { describe, expect, test } from "vitest";

describe(getCritterStandInPlaces, () => {
  const crabA: MaterialSourcePlace = { id: "a", kind: { hasStandIn: true, itemId: 0 }, position: { x: 1, z: 2 } };
  const crabB: MaterialSourcePlace = { id: "b", kind: { hasStandIn: true, itemId: 0 }, position: { x: 3, z: 4 } };
  const butterfly: MaterialSourcePlace = { id: "c", kind: { hasStandIn: false, itemId: 0 }, position: { x: 5, z: 6 } };

  test("a critter stands at each of its points", () => {
    expect.hasAssertions();

    expect(getCritterStandInPlaces([crabA, crabB])).toStrictEqual([crabA, crabB]);
  });

  test("a critter whose picked item is a chest stands at no point", () => {
    expect.hasAssertions();

    expect(getCritterStandInPlaces([crabA, butterfly, crabB])).toStrictEqual([crabA, crabB]);
  });
});
