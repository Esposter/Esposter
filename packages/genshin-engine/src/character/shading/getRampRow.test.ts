import { COOL_RAMP_ROW_BASE, RAMP_ROW_BASE, RAMP_ROW_STEP } from "#src/character/shading/constants";
import { getRampRow } from "#src/character/shading/getRampRow";
import { describe, expect, test } from "vitest";

describe(getRampRow, () => {
  test("places the first row at the base and each region after it a step on", () => {
    expect.hasAssertions();

    expect(getRampRow(1, false)).toBeCloseTo(RAMP_ROW_BASE);
    expect(getRampRow(2, false)).toBeCloseTo(RAMP_ROW_BASE + RAMP_ROW_STEP);
    expect(getRampRow(5, false)).toBeCloseTo(RAMP_ROW_BASE + 4 * RAMP_ROW_STEP);
  });

  test("places the cool shadow's rows from their own base, the same step on", () => {
    expect.hasAssertions();

    expect(getRampRow(1, true)).toBeCloseTo(COOL_RAMP_ROW_BASE);
    expect(getRampRow(5, true)).toBeCloseTo(COOL_RAMP_ROW_BASE + 4 * RAMP_ROW_STEP);
  });
});
