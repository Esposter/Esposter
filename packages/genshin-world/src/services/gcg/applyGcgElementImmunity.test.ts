import { Element } from "#src/models/shared/Element";
import { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";
import { openGcgDuel } from "#src/services/gcg/openGcgDuel.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("the Electro Slime's Elemental Lifeform", () => {
  const SEED = 4;
  const MONSTER_DECK_ID = 11_002;
  const TUTORIAL_DECK_ID = 1;
  // Electro Slime is the monster deck's last character, the one that holds Elemental Lifeform: Electro from the
  // Battle's start
  const ELECTRO_SLIME_INDEX = 2;

  test("should have Electro applied from the battle's start, and take no Electro DMG", async () => {
    expect.hasAssertions();

    const duel = await openGcgDuel([MONSTER_DECK_ID, TUTORIAL_DECK_ID], SEED);
    takeOne(duel.sides, 0).activeIndex = ELECTRO_SLIME_INDEX;
    const slime = takeOne(takeOne(duel.sides, 0).characters, ELECTRO_SLIME_INDEX);
    const startingAura = slime.aura;
    applyGcgDamage(duel, 1, { damageType: Element.Electro, value: 2 }, duel.rule);

    expect({ aura: startingAura, hp: slime.hp }).toStrictEqual({ aura: Element.Electro, hp: slime.character.hp });
  });
});
