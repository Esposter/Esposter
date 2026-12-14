import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Currency } from "#src/models/inventory/Currency";
import { createTestCharacter } from "#src/services/character/createTestCharacter.test";
import { levelUpCharacter } from "#src/services/character/levelUpCharacter";
import { readStatTables } from "#src/services/character/readStatTables";
import { CHARACTER_EXP_ONE_STAR_ITEM_ID, CHARACTER_EXP_TWO_STAR_ITEM_ID } from "#src/services/chest/constants";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { describe, expect, test } from "vitest";

const { characterExpMaterials: expMaterials, characterExpToNext: expToNext } =
  await readStatTables(GAME_DATA_LOCAL_BASE_URL);

describe(levelUpCharacter, () => {
  const CHARACTER = createTestCharacter({ ascension: 1, level: 7 });
  const ADVENTURERS_EXPERIENCE = createMaterialDefinition(CHARACTER_EXP_TWO_STAR_ITEM_ID);
  const WANDERERS_ADVICE = createMaterialDefinition(CHARACTER_EXP_ONE_STAR_ITEM_ID);

  // Level 7 needs 3,725 Character EXP to reach level 8: one Adventurer's Experience covers it, at 1,000 Mora for its
  // 5,000
  test("level Up spends Character EXP materials", () => {
    expect.hasAssertions();
    expect(
      levelUpCharacter(CHARACTER, {
        expMaterials,
        expToNext,
        inventory: {
          items: [{ definition: ADVENTURERS_EXPERIENCE, id: 0, quantity: 1 }],
          nextId: 1,
          quickSwapItemIds: [],
        },
        maxLevel: 20,
        wallet: { ...EMPTY_WALLET, [Currency.Mora]: 1000 },
      }),
    ).toStrictEqual({
      character: { ...CHARACTER, level: 8 },
      inventory: { items: [], nextId: 1, quickSwapItemIds: [] },
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: 0 },
    });
  });

  // Three Wanderer's Advice give 3,000 of the 3,725 the level needs, so nothing is taken and the level is not raised
  test("level Up is refused without enough Character EXP materials", () => {
    expect.hasAssertions();
    expect(
      levelUpCharacter(CHARACTER, {
        expMaterials,
        expToNext,
        inventory: { items: [{ definition: WANDERERS_ADVICE, id: 0, quantity: 3 }], nextId: 1, quickSwapItemIds: [] },
        maxLevel: 20,
        wallet: { ...EMPTY_WALLET, [Currency.Mora]: 1000 },
      }),
    ).toBeUndefined();
  });
});
