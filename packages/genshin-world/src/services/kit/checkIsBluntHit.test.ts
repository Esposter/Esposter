import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { checkIsBluntHit } from "#src/services/kit/checkIsBluntHit";
import { KIT_HIT } from "#src/services/kit/constants.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(checkIsBluntHit, () => {
  const GEO_WIELDER = { element: Element.Geo };
  const PYRO_WIELDER = { element: Element.Pyro };

  test("a hit whose record flags it blunt is blunt, whatever its wielder's element", () => {
    expect.hasAssertions();

    expect(checkIsBluntHit(PYRO_WIELDER, { ...KIT_HIT, element: Element.Pyro, isBlunt: true })).toBe(true);
    expect(checkIsBluntHit(PYRO_WIELDER, { ...KIT_HIT, element: Element.Pyro })).toBe(false);
  });

  test("a hit naming its element is not blunt for a Geo wielder, and an excepted Geo hit stays non-blunt", () => {
    expect.hasAssertions();

    expect(checkIsBluntHit(GEO_WIELDER, { ...KIT_HIT, element: Element.Pyro, gauge: 1 })).toBe(false);
    expect(checkIsBluntHit(GEO_WIELDER, { ...KIT_HIT, element: Element.Geo, gauge: 1 })).toBe(false);
  });

  test("a hit naming no element of its own is blunt for a Geo wielder, and not for another", () => {
    expect.hasAssertions();

    expect(checkIsBluntHit(GEO_WIELDER, { ...KIT_HIT, gauge: 1 })).toBe(true);
    expect(checkIsBluntHit(PYRO_WIELDER, { ...KIT_HIT, gauge: 1 })).toBe(false);
  });

  test("a physical hit is not blunt for a Geo wielder, as it deals no element", () => {
    expect.hasAssertions();

    expect(checkIsBluntHit(GEO_WIELDER, KIT_HIT)).toBe(false);
  });

  test("a geo traveler's skill, which takes its wielder's element, is blunt, an anemo one is not", () => {
    expect.hasAssertions();

    const skill = takeOne(TRAVELER_KIT.elementalSkill.hits, 0);

    expect(checkIsBluntHit(GEO_WIELDER, skill)).toBe(true);
    expect(checkIsBluntHit({ element: Element.Anemo }, skill)).toBe(false);
  });
});
