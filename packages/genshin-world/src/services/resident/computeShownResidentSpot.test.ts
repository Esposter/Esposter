import { computeShownResidentSpot } from "#src/services/resident/computeShownResidentSpot";
import { DAY_SPOT, NIGHT_SPOT } from "#src/services/resident/constants.test";
import { describe, expect, test } from "vitest";

describe(computeShownResidentSpot, () => {
  test("moves to the spot the clock gives when the resident is out of view", () => {
    expect.hasAssertions();
    expect(computeShownResidentSpot(DAY_SPOT, NIGHT_SPOT, () => false)).toStrictEqual(NIGHT_SPOT);
    expect(computeShownResidentSpot(DAY_SPOT, undefined, () => false)).toBeUndefined();
  });

  test("holds the spot it stands at while the resident is in view", () => {
    expect.hasAssertions();
    expect(computeShownResidentSpot(DAY_SPOT, NIGHT_SPOT, (spot) => spot === DAY_SPOT)).toStrictEqual(DAY_SPOT);
    expect(computeShownResidentSpot(DAY_SPOT, undefined, () => true)).toStrictEqual(DAY_SPOT);
    expect(computeShownResidentSpot(undefined, NIGHT_SPOT, () => true)).toBeUndefined();
  });
});
