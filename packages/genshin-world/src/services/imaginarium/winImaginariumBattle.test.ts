import type { ImaginariumMember } from "#src/models/imaginarium/ImaginariumMember";

import { IMAGINARIUM_BATTLE_CHOICE_COUNT, IMAGINARIUM_BATTLE_FLOWERS } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_MEMBER } from "#src/services/imaginarium/constants.test";
import { winImaginariumBattle } from "#src/services/imaginarium/winImaginariumBattle";
import { describe, expect, test } from "vitest";

describe(winImaginariumBattle, () => {
  const alternateCast: ImaginariumMember[] = [
    { ...IMAGINARIUM_MEMBER, vigor: 2 },
    { ...IMAGINARIUM_MEMBER, isSpecialGuest: true, vigor: 2 },
    { ...IMAGINARIUM_MEMBER, vigor: 2 },
  ];

  test("a Battle Event offers a choice of two Alternate Cast members", () => {
    expect.hasAssertions();

    const result = winImaginariumBattle(0, alternateCast, () => 0);

    expect(result.flowers).toBe(IMAGINARIUM_BATTLE_FLOWERS);
    expect(result.choices).toHaveLength(IMAGINARIUM_BATTLE_CHOICE_COUNT);
    expect(new Set(result.choices).size).toBe(IMAGINARIUM_BATTLE_CHOICE_COUNT);
  });
});
