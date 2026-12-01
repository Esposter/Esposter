import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { SHATTERING_ICE_ID } from "#src/services/gcg/cards/constants";
import { checkCanPlayGcgElementalResonance } from "#src/services/gcg/effects/checkCanPlayGcgElementalResonance";
import { placeGcgZoneCard } from "#src/services/gcg/effects/placeGcgZoneCard";
import { takeOne } from "@esposter/shared";

const SHATTERING_ICE_BONUS = 2;

// Elemental Resonance: Shattering Ice, a Cryo Elemental Resonance event: the active character deals 2 more DMG on her
// Next instance this Round. It is held as a status on her until that instance, or until the Round ends (the wiki's
// Elemental Resonance: Shattering Ice). It is played with two Cryo characters on its side, as the Elemental Resonance
// Group is
export const shatteringIce: GcgCardModule = {
  checkIsPlayable: ({ duel, sideIndex }) =>
    checkCanPlayGcgElementalResonance(takeOne(duel.sides, sideIndex), Element.Cryo),
  initialRounds: 1,
  initialUsages: 1,
  modifyDamageDealt: (_context, damage, zoneCard) => {
    if (zoneCard.usages <= 0) return damage;
    zoneCard.usages -= 1;
    return { ...damage, value: damage.value + SHATTERING_ICE_BONUS };
  },
  play: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    placeGcgZoneCard(takeOne(side.characters, side.activeIndex).statuses, SHATTERING_ICE_ID, shatteringIce);
  },
};
