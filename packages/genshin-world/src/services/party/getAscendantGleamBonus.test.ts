import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { getAscendantGleamBonus } from "#src/services/party/getAscendantGleamBonus";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

const createCombatant = (element: Element, attributeLines: AttributeLine[]): Combatant =>
  createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, {
    attributes: computeCharacterAttributes(attributeLines),
    element,
    level: 90,
  });

describe(getAscendantGleamBonus, () => {
  test.each([
    [Element.Electro, Attribute.Attack, 2000],
    [Element.Pyro, Attribute.Attack, 2000],
    [Element.Cryo, Attribute.Attack, 2000],
    [Element.Hydro, Attribute.Health, 30_000],
    [Element.Dendro, Attribute.ElementalMastery, 800],
    [Element.Anemo, Attribute.ElementalMastery, 800],
    [Element.Geo, Attribute.Defense, 1800],
  ])("gives 18%% from a %s character with %s at %i", (element, attribute, value) => {
    expect.hasAssertions();

    expect(getAscendantGleamBonus(createCombatant(element, [{ attribute, value }]))).toBeCloseTo(0.18);
  });

  test("gives at most 36%", () => {
    expect.hasAssertions();

    expect(
      getAscendantGleamBonus(createCombatant(Element.Electro, [{ attribute: Attribute.Attack, value: 5000 }])),
    ).toBe(0.36);
  });
});
