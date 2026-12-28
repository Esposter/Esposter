import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { Loft } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { toPlacedParts } from "#src/services/world/toPlacedParts";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(toPlacedParts, () => {
  const MESH = "a";
  const placement: LandmarkModel["placements"][number] = {
    mesh: MESH,
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
  };

  test("stands every place of a sculpted part on the one geometry", () => {
    expect.hasAssertions();

    const placedParts = toPlacedParts({
      parts: {
        [MESH]: {
          stacks: [
            {
              position: [0, 0, 0],
              rotation: [0, 0, 0, 1],
              sections: [
                { centre: [0, 0], colors: [0, 0, 0], height: 0, radii: [1, 1, 1] },
                { centre: [0, 0], colors: [0, 0, 0], height: 1, radii: [1, 1, 1] },
              ],
            },
          ],
        },
      },
      placements: [placement, { ...placement, position: [1, 0, 0] }],
    });

    expect(placedParts[PartLight.Glowing]).toHaveLength(0);
    expect(placedParts[PartLight.Plain]).toHaveLength(1);
    expect(takeOne(placedParts[PartLight.Plain]).matrices).toHaveLength(2);
  });

  test("keeps the lofts a body walks through apart from the solid ones", () => {
    expect.hasAssertions();

    const loft: Loft = {
      color: 0,
      outline: [
        [0, 0],
        [0, 1],
        [1, 0],
      ],
      rings: [
        [0, 0, 0, 1, 1],
        [1, 0, 0, 1, 1],
      ],
      rotation: [0, 0, 0, 1],
    };
    const { [PartLight.Plain]: plain } = toPlacedParts({
      parts: { [MESH]: { lofts: [loft, { ...loft, isPassable: true }] } },
      placements: [placement],
    });

    expect(plain.map(({ isPassable }) => Boolean(isPassable))).toStrictEqual([false, true]);
  });
});
