import type { Character } from "#src/models/character/Character";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { TalentUpgradeRefusal } from "#src/models/character/TalentUpgradeRefusal";
import {
  TALENT_UPGRADE_INVENTORY,
  TALENT_UPGRADE_MATERIAL,
  TALENT_UPGRADE_WALLET,
} from "#src/services/character/constants.test";
import { createTestCharacter } from "#src/services/character/createTestCharacter.test";
import { getTalentRows } from "#src/services/character/getTalentRows";
import { describe, expect, test } from "vitest";

describe(getTalentRows, () => {
  const CHARACTER = createTestCharacter({
    ascension: 2,
    level: 20,
    talentLevels: {
      [CombatTalent.ElementalBurst]: 10,
      [CombatTalent.ElementalSkill]: 10,
      [CombatTalent.NormalAttack]: 1,
    },
  });
  const TALENT_GROUP_IDS = {
    [CombatTalent.ElementalBurst]: 3,
    [CombatTalent.ElementalSkill]: 2,
    [CombatTalent.NormalAttack]: 1,
  };
  const UPGRADES = [{ coinCost: 500, costItems: [{ count: 3, id: TALENT_UPGRADE_MATERIAL.id }], level: 2, phase: 2 }];
  const TALENT_UPGRADE_MAP = { 1: UPGRADES };

  test("a talent row shows its next level's phase and cost", () => {
    expect.hasAssertions();

    expect(
      getTalentRows(CHARACTER, TALENT_GROUP_IDS, TALENT_UPGRADE_MAP, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual([
      { level: 1, refusal: undefined, talent: CombatTalent.NormalAttack, upgrade: UPGRADES[0] },
      { level: 10, refusal: TalentUpgradeRefusal.LastLevel, talent: CombatTalent.ElementalSkill, upgrade: undefined },
      { level: 10, refusal: TalentUpgradeRefusal.LastLevel, talent: CombatTalent.ElementalBurst, upgrade: undefined },
    ]);
  });

  test("a talent at its last level cannot be upgraded", () => {
    expect.hasAssertions();

    const lastLevelCharacter: Character = {
      ...CHARACTER,
      talentLevels: {
        [CombatTalent.ElementalBurst]: 10,
        [CombatTalent.ElementalSkill]: 10,
        [CombatTalent.NormalAttack]: 10,
      },
    };

    expect(
      getTalentRows(lastLevelCharacter, TALENT_GROUP_IDS, TALENT_UPGRADE_MAP, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual([
      { level: 10, refusal: TalentUpgradeRefusal.LastLevel, talent: CombatTalent.NormalAttack, upgrade: undefined },
      { level: 10, refusal: TalentUpgradeRefusal.LastLevel, talent: CombatTalent.ElementalSkill, upgrade: undefined },
      { level: 10, refusal: TalentUpgradeRefusal.LastLevel, talent: CombatTalent.ElementalBurst, upgrade: undefined },
    ]);
  });
});
