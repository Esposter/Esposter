import type { Resident } from "#src/models/world/Resident";

import { computeResidentSpot } from "#src/services/resident/computeResidentSpot";
import { DAY_END_MINUTES, DAY_START_MINUTES } from "#src/services/resident/constants";
import { DAY_SPOT, NIGHT_SPOT } from "#src/services/resident/constants.test";
import { describe, expect, test } from "vitest";

describe(computeResidentSpot, () => {
  const RESIDENT: Resident = {
    areaId: "areaId",
    day: DAY_SPOT,
    id: "id",
    nameTextId: "nameTextId",
    night: NIGHT_SPOT,
    talkId: "talkId",
  };

  test("keeps the day spot from six in the morning until seven at night, and the night spot either side", () => {
    expect.hasAssertions();
    expect(computeResidentSpot(RESIDENT, DAY_START_MINUTES - 1)).toStrictEqual(NIGHT_SPOT);
    expect(computeResidentSpot(RESIDENT, DAY_START_MINUTES)).toStrictEqual(DAY_SPOT);
    expect(computeResidentSpot(RESIDENT, DAY_END_MINUTES - 1)).toStrictEqual(DAY_SPOT);
    expect(computeResidentSpot(RESIDENT, DAY_END_MINUTES)).toStrictEqual(NIGHT_SPOT);
  });

  test("keeps the day spot through the night when the resident has no night spot", () => {
    expect.hasAssertions();
    expect(computeResidentSpot({ ...RESIDENT, night: undefined }, DAY_END_MINUTES)).toStrictEqual(DAY_SPOT);
    expect(computeResidentSpot({ ...RESIDENT, night: undefined }, DAY_START_MINUTES - 1)).toStrictEqual(DAY_SPOT);
  });

  test("a resident marked absent at night is not drawn after dark", () => {
    expect.hasAssertions();
    expect(
      computeResidentSpot({ ...RESIDENT, absentAtNight: true, night: undefined }, DAY_END_MINUTES),
    ).toBeUndefined();
    expect(computeResidentSpot({ ...RESIDENT, absentAtNight: true }, DAY_START_MINUTES - 1)).toBeUndefined();
    expect(computeResidentSpot({ ...RESIDENT, absentAtNight: true }, DAY_START_MINUTES)).toStrictEqual(DAY_SPOT);
  });

  test("is absent in the day when the resident keeps no day spot", () => {
    expect.hasAssertions();
    expect(computeResidentSpot({ ...RESIDENT, day: undefined }, DAY_START_MINUTES)).toBeUndefined();
  });
});
