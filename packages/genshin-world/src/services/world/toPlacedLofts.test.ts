import type { LoftsRecord } from "#src/models/world/LoftsRecord";

import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { takeOne } from "@esposter/shared";
import { Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";

describe(toPlacedLofts, () => {
  const MESH = "a";
  const placement: LoftsRecord["placements"][number] = {
    mesh: MESH,
    position: [10, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [2, 2, 2],
  };
  const lofts: LoftsRecord["lofts"] = {
    [MESH]: [
      {
        color: 0,
        outline: [
          [0, 1],
          [1, 1],
          [1, 0],
        ],
        rings: [[0, 0, 0, 1, 1]],
        rotation: [0, 0, 0, 1],
      },
    ],
  };

  test("stands every place of a part on the one geometry, and draws no part that stands nowhere", () => {
    expect.hasAssertions();

    const { placedLofts } = toPlacedLofts({
      lofts: { ...lofts, b: takeOne(Object.values(lofts)) },
      placements: [placement, { ...placement, position: [20, 0, 0] }],
    });

    expect(placedLofts).toHaveLength(1);
    expect(
      takeOne(placedLofts).matrices.map((matrix) => new Vector3(1, 0, 0).applyMatrix4(matrix).toArray()),
    ).toStrictEqual([
      [12, 0, 0],
      [22, 0, 0],
    ]);
  });

  test("draws a part's windows apart from the rest of it, at the same places", () => {
    expect.hasAssertions();

    const [loft] = takeOne(Object.values(lofts));
    assert.exists(loft);
    const { glowingLofts, placedLofts } = toPlacedLofts({
      lofts: { [MESH]: [loft, { ...loft, glow: [1, 1, 1] }] },
      placements: [placement],
    });

    expect(placedLofts.map(({ geometry }) => geometry.hasAttribute("glow"))).toStrictEqual([false]);
    expect(glowingLofts.map(({ geometry }) => geometry.hasAttribute("glow"))).toStrictEqual([true]);
    expect(takeOne(glowingLofts).matrices).toStrictEqual(takeOne(placedLofts).matrices);
  });

  test("refuses a place whose part the record does not hold", () => {
    expect.hasAssertions();

    expect(() => toPlacedLofts({ lofts: {}, placements: [placement] })).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, is placed by a record that holds no such part]`,
    );
  });
});
