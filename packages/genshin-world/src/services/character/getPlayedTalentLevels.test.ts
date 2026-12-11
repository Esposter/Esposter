import type { Constellation } from "#src/models/character/Constellation";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { getPlayedTalentLevels } from "#src/services/character/getPlayedTalentLevels";
import { describe, expect, test } from "vitest";

describe(getPlayedTalentLevels, () => {
  const CONSTELLATIONS: Constellation[] = [
    { descriptionTextId: "descriptionTextId", nameTextId: "nameTextId", paramList: [] },
    { descriptionTextId: "descriptionTextId", nameTextId: "nameTextId", paramList: [] },
    {
      descriptionTextId: "descriptionTextId",
      nameTextId: "nameTextId",
      paramList: [],
      raise: { levels: 3, talent: CombatTalent.ElementalSkill },
    },
  ];

  test("a constellation raises a talent above level ten", () => {
    expect.hasAssertions();

    expect(
      getPlayedTalentLevels(
        {
          constellationCount: 3,
          talentLevels: {
            [CombatTalent.ElementalBurst]: 1,
            [CombatTalent.ElementalSkill]: 10,
            [CombatTalent.NormalAttack]: 1,
          },
        },
        CONSTELLATIONS,
      ),
    ).toStrictEqual({
      [CombatTalent.ElementalBurst]: 1,
      [CombatTalent.ElementalSkill]: 13,
      [CombatTalent.NormalAttack]: 1,
    });
  });
});
