import type { Character } from "#src/models/character/Character";
import type { TalentUpgrade } from "#src/models/character/TalentUpgrade";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { TalentUpgradeRefusal } from "#src/models/character/TalentUpgradeRefusal";
import { Currency } from "#src/models/inventory/Currency";
import {
  TALENT_UPGRADE_INVENTORY,
  TALENT_UPGRADE_MATERIAL,
  TALENT_UPGRADE_WALLET,
} from "#src/services/character/constants.test";
import { createTestCharacter } from "#src/services/character/createTestCharacter.test";
import { getTalentUpgradeRefusal } from "#src/services/character/getTalentUpgradeRefusal";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { describe, expect, test } from "vitest";

describe(getTalentUpgradeRefusal, () => {
  const CHARACTER = createTestCharacter({ ascension: 2, level: 20 });
  const UPGRADES: TalentUpgrade[] = [
    { coinCost: 500, costItems: [{ count: 3, id: TALENT_UPGRADE_MATERIAL.id }], level: 2, phase: 2 },
  ];

  test("a talent at its last level cannot be upgraded", () => {
    expect.hasAssertions();

    const lastLevelCharacter: Character = {
      ...CHARACTER,
      talentLevels: { ...CHARACTER.talentLevels, [CombatTalent.NormalAttack]: 10 },
    };

    expect(
      getTalentUpgradeRefusal(lastLevelCharacter, CombatTalent.NormalAttack, UPGRADES, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual(TalentUpgradeRefusal.LastLevel);
  });

  test("a talent past the character's phase shows the phase it needs", () => {
    expect.hasAssertions();

    expect(
      getTalentUpgradeRefusal({ ...CHARACTER, ascension: 1 }, CombatTalent.NormalAttack, UPGRADES, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual(TalentUpgradeRefusal.Phase);
  });

  test("a talent short of Mora shows the Mora it needs", () => {
    expect.hasAssertions();

    expect(
      getTalentUpgradeRefusal(CHARACTER, CombatTalent.NormalAttack, UPGRADES, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: { ...EMPTY_WALLET, [Currency.Mora]: 499 },
      }),
    ).toStrictEqual(TalentUpgradeRefusal.Mora);
  });

  test("a talent missing materials shows the materials it needs", () => {
    expect.hasAssertions();

    expect(
      getTalentUpgradeRefusal(CHARACTER, CombatTalent.NormalAttack, UPGRADES, {
        inventory: {
          items: [{ definition: TALENT_UPGRADE_MATERIAL, id: 0, quantity: 2 }],
          nextId: 1,
          quickSwapItemIds: [],
        },
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual(TalentUpgradeRefusal.Materials);
  });

  test("a talent whose materials name one item twice needs both counts in the bag", () => {
    expect.hasAssertions();

    const upgrades: TalentUpgrade[] = [
      {
        coinCost: 500,
        costItems: [
          { count: 3, id: TALENT_UPGRADE_MATERIAL.id },
          { count: 3, id: TALENT_UPGRADE_MATERIAL.id },
        ],
        level: 2,
        phase: 2,
      },
    ];

    expect(
      getTalentUpgradeRefusal(CHARACTER, CombatTalent.NormalAttack, upgrades, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toStrictEqual(TalentUpgradeRefusal.Materials);
  });

  test("a talent that meets every requirement can be upgraded", () => {
    expect.hasAssertions();

    expect(
      getTalentUpgradeRefusal(CHARACTER, CombatTalent.NormalAttack, UPGRADES, {
        inventory: TALENT_UPGRADE_INVENTORY,
        wallet: TALENT_UPGRADE_WALLET,
      }),
    ).toBeUndefined();
  });
});
