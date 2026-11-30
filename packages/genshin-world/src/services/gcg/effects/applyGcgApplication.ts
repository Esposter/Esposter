import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { Element } from "#src/models/shared/Element";

import { GcgAura } from "#src/models/gcg/GcgAura";
import { GCG_AURA_ELEMENTS } from "#src/services/gcg/constants";
import { applyGcgNonDamageReactionEffects } from "#src/services/gcg/effects/applyGcgNonDamageReactionEffects";
import { getGcgReactionKind } from "#src/services/gcg/getGcgReactionKind";
import { switchGcgActiveCharacter } from "#src/services/gcg/switchGcgActiveCharacter";

// An element applied to a character with no damage, by a card's effect on the side at sideIndex.
// A character holding no aura takes the element as its aura when GCG_AURA_ELEMENTS lists it.
// One holding an aura reacts with the element when the rule lists the pair.
// The aura is spent, and the reaction's effects that deal no DMG land.
// A non-DMG application's DMG-dealing effects are ignored (the wiki's Elemental Reaction Rules).
// An element the aura makes no reaction with leaves the aura standing.
export const applyGcgApplication = (
  duel: GcgDuel,
  sideIndex: number,
  character: GcgCharacterState,
  element: Element,
): void => {
  const aura = character.aura;
  if (aura === GcgAura.None) {
    if (GCG_AURA_ELEMENTS.includes(element)) character.aura = element;
    return;
  }
  const reaction = getGcgReactionKind(duel.rule, aura, element);
  if (reaction === undefined) return;
  character.aura = GcgAura.None;
  applyGcgNonDamageReactionEffects(duel, sideIndex, sideIndex, character, reaction, switchGcgActiveCharacter);
};
