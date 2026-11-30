import { Element } from "#src/models/shared/Element";
import { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";
import { LARGE_WIND_SPIRIT_ID } from "#src/services/gcg/cards/constants";
import { largeWindSpirit } from "#src/services/gcg/cards/largeWindSpirit";
import { createGcgZoneCard } from "#src/services/gcg/effects/createGcgZoneCard";
import { openGcgDuel } from "#src/services/gcg/openGcgDuel.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("the Large Wind Spirit's Swirl conversion", () => {
  const SEED = 6;
  const TUTORIAL_DECK_ID = 1;

  test("should convert to the Swirled element on the first Swirl its side makes, and not again", async () => {
    expect.hasAssertions();

    const duel = await openGcgDuel([TUTORIAL_DECK_ID, TUTORIAL_DECK_ID], SEED);
    takeOne(duel.sides, 0).summons.push(createGcgZoneCard(LARGE_WIND_SPIRIT_ID, largeWindSpirit));
    const defender = takeOne(takeOne(duel.sides, 1).characters, takeOne(duel.sides, 1).activeIndex);
    defender.aura = Element.Pyro;
    applyGcgDamage(duel, 0, { damageType: Element.Anemo, value: 1 }, duel.rule);
    const convertedElement = takeOne(duel.sides, 0).summons[0]?.element;
    defender.aura = Element.Hydro;
    applyGcgDamage(duel, 0, { damageType: Element.Anemo, value: 1 }, duel.rule);

    expect({ convertedElement, elementAfterSecondSwirl: takeOne(duel.sides, 0).summons[0]?.element }).toStrictEqual({
      convertedElement: Element.Pyro,
      elementAfterSecondSwirl: Element.Pyro,
    });
  });
});
