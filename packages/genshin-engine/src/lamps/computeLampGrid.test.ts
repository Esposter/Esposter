import type { Lamp } from "#src/models/lamps/Lamp";

import { computeLampGrid } from "#src/lamps/computeLampGrid";
import { LAMP_CELL_SIZE, LAMP_REACH } from "#src/lamps/constants";
import { describe, expect, test } from "vitest";

describe(computeLampGrid, () => {
  const lamp: Lamp = { flux: [LAMP_CELL_SIZE ** 2, 0, 0], position: [0, 0, 0] };

  test("a lamp is brightest where it stands and dark at its reach", () => {
    expect.hasAssertions();

    const { data, origin, size } = computeLampGrid([lamp]);
    const [width, height] = size;
    const middle = LAMP_REACH / LAMP_CELL_SIZE;
    const getLight = (column: number): number | undefined => data[((middle * height + middle) * width + column) * 4];

    expect(origin).toStrictEqual([-LAMP_REACH, -LAMP_REACH, -LAMP_REACH]);
    expect(getLight(middle)).toBe(1);
    expect(getLight(middle + 2)).toBeCloseTo((1 - (2 / middle) ** 2) ** 2 / 4, 6);
    expect(getLight(0)).toBe(0);
  });

  test("lamps' lights add up, each in its own colour", () => {
    expect.hasAssertions();

    const { data } = computeLampGrid([lamp, lamp, { ...lamp, flux: [0, 0, LAMP_CELL_SIZE ** 2] }]);

    expect(
      [0, 1, 2].map((channel) => Math.max(...data.filter((_value, index) => index % 4 === channel))),
    ).toStrictEqual([2, 0, 1]);
  });
});
