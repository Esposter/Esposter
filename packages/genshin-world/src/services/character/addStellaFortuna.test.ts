import { addStellaFortuna } from "#src/services/character/addStellaFortuna";
import { createTestCharacter } from "#src/services/character/createTestCharacter.test";
import { describe, expect, test } from "vitest";

describe(addStellaFortuna, () => {
  const CHARACTER = createTestCharacter();
  const OTHER_CHARACTER = createTestCharacter({ id: 2 });

  test("a duplicate draw adds its Stella Fortuna to the character at once", () => {
    expect.hasAssertions();

    expect(addStellaFortuna([CHARACTER, OTHER_CHARACTER], new Map([[CHARACTER.id, 1]]))).toStrictEqual([
      { ...CHARACTER, stellaFortunaCount: 1 },
      OTHER_CHARACTER,
    ]);
  });
});
