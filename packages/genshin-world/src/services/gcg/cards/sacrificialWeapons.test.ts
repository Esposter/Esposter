import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { Element } from "#src/models/shared/Element";
import { SACRIFICIAL_BOW_ID, SACRIFICIAL_GREATSWORD_ID, SACRIFICIAL_SWORD_ID } from "#src/services/gcg/cards/constants";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { sacrificialBow } from "#src/services/gcg/cards/sacrificialBow";
import { sacrificialGreatsword } from "#src/services/gcg/cards/sacrificialGreatsword";
import { sacrificialSword } from "#src/services/gcg/cards/sacrificialSword";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { createGcgZoneCard } from "#src/services/gcg/effects/createGcgZoneCard";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

// Plays a weapon on a character of the element, deals a hit, then uses an elemental skill twice in one round
const useWeapon = (module: GcgCardModule, cardId: number, element: Element) => {
  const ELEMENTAL_SKILL: GcgSkill = { costs: [], effect: "", energyGain: 0, id: 1, kind: GcgSkillKind.ElementalSkill };
  const side = createSideState([createGcgCharacterState({ character: { element } })]);
  const duel = createDuel([side, side]);
  const context: GcgEffectContext = { duel, sideIndex: 0 };
  const zoneCard = createGcgZoneCard(cardId, module);
  const damage = module.modifyDamageDealt?.(context, { damageType: Element.Pyro, value: 2 }, zoneCard);
  module.onSkillUsed?.(context, ELEMENTAL_SKILL, zoneCard, []);
  module.onSkillUsed?.(context, ELEMENTAL_SKILL, zoneCard, []);
  return { damage, dice: takeOne(duel.sides, 0).dice, usedCardIds: takeOne(duel.sides, 0).usedCardIds };
};

describe("the sacrificial weapons", () => {
  test.each([
    {
      cardId: SACRIFICIAL_GREATSWORD_ID,
      element: Element.Electro,
      module: sacrificialGreatsword,
      name: "sacrificialGreatsword",
    },
    { cardId: SACRIFICIAL_SWORD_ID, element: Element.Hydro, module: sacrificialSword, name: "sacrificialSword" },
    { cardId: SACRIFICIAL_BOW_ID, element: Element.Cryo, module: sacrificialBow, name: "sacrificialBow" },
  ])(
    "$name deals +1 DMG, and a die of its element is made once per round after an elemental skill",
    ({ cardId, element, module }) => {
      expect.hasAssertions();
      expect(useWeapon(module, cardId, element)).toStrictEqual({
        damage: { damageType: Element.Pyro, value: 3 },
        dice: [element],
        usedCardIds: [cardId],
      });
    },
  );
});
