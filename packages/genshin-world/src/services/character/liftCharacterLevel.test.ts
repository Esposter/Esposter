import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { MASTERLESS_STELLA_FORTUNA_ID } from "#src/services/character/constants";
import { createTestCharacter } from "#src/services/character/createTestCharacter.test";
import { liftCharacterLevel } from "#src/services/character/liftCharacterLevel";
import { readStatTables } from "#src/services/character/readStatTables";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { describe, expect, test } from "vitest";

const { masterlessLevelLiftMap } = await readStatTables(GAME_DATA_LOCAL_BASE_URL);

describe(liftCharacterLevel, () => {
  const CHARACTER = createTestCharacter({ ascension: 6, level: 90 });
  const MASTERLESS_STELLA_FORTUNA = createMaterialDefinition(MASTERLESS_STELLA_FORTUNA_ID);

  test("masterless Stella Fortuna lifts a character from level 90 to 95", () => {
    expect.hasAssertions();
    expect(
      liftCharacterLevel(CHARACTER, {
        inventory: {
          items: [{ definition: MASTERLESS_STELLA_FORTUNA, id: 0, quantity: 1 }],
          nextId: 1,
          quickSwapItemIds: [],
        },
        masterlessLevelLiftMap,
      }),
    ).toStrictEqual({
      character: { ...CHARACTER, level: 95 },
      inventory: { items: [], nextId: 1, quickSwapItemIds: [] },
    });
  });

  test("masterless Stella Fortuna lifts a character from level 95 to 100", () => {
    expect.hasAssertions();

    const character = { ...CHARACTER, level: 95 };

    expect(
      liftCharacterLevel(character, {
        inventory: {
          items: [{ definition: MASTERLESS_STELLA_FORTUNA, id: 0, quantity: 2 }],
          nextId: 1,
          quickSwapItemIds: [],
        },
        masterlessLevelLiftMap,
      }),
    ).toStrictEqual({
      character: { ...character, level: 100 },
      inventory: { items: [], nextId: 1, quickSwapItemIds: [] },
    });
  });
});
