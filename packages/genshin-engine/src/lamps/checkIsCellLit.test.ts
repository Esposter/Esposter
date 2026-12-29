import { checkIsCellLit } from "#src/lamps/checkIsCellLit";
import { LAMP_CELL_SIZE } from "#src/lamps/constants";
import { createLamp } from "#src/lamps/createLamp.test";
import { describe, expect, test } from "vitest";

describe(checkIsCellLit, () => {
  test("a cube is lit from its nearest side, and not once that is out of reach", () => {
    expect.hasAssertions();

    // The cube's near side stands a metre short of its middle's half
    const lamp = createLamp({ reach: 2 });

    expect(checkIsCellLit(lamp, LAMP_CELL_SIZE / 2 + 1, 0, 0)).toBe(true);
    expect(checkIsCellLit(lamp, LAMP_CELL_SIZE / 2 + 2, 0, 0)).toBe(false);
  });

  test("a cube behind a lamp's cone is not lit", () => {
    expect.hasAssertions();

    const lamp = createLamp({
      cone: { direction: [1, 0, 0], innerCosine: 1, outerCosine: Math.SQRT1_2 },
      reach: LAMP_CELL_SIZE * 4,
    });

    expect(checkIsCellLit(lamp, LAMP_CELL_SIZE * 2, 0, 0)).toBe(true);
    expect(checkIsCellLit(lamp, -LAMP_CELL_SIZE * 2, 0, 0)).toBe(false);
  });

  test("a cube behind a narrow cone is lit only where it touches the lamp", () => {
    expect.hasAssertions();

    const lamp = createLamp({
      cone: { direction: [1, 0, 0], innerCosine: 1, outerCosine: Math.cos(Math.PI / 6) },
      reach: LAMP_CELL_SIZE * 2,
    });

    expect(checkIsCellLit(lamp, -LAMP_CELL_SIZE / 2, 0, 0)).toBe(true);
    expect(checkIsCellLit(lamp, -LAMP_CELL_SIZE * 1.5, 0, 0)).toBe(false);
  });
});
