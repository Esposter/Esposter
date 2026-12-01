import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import { addGcgShield } from "#src/services/gcg/effects/addGcgShield";
import { checkCanPlayGcgElementalResonance } from "#src/services/gcg/effects/checkCanPlayGcgElementalResonance";
import { takeOne } from "@esposter/shared";

const ENDURING_ROCK_SHIELD = 3;

// Elemental Resonance: Enduring Rock: 3 shield points to the active character, and the card is played only with two Geo
// Characters in the party
export const elementalResonanceEnduringRock: GcgCardModule = {
  checkIsPlayable: ({ duel, sideIndex }) =>
    checkCanPlayGcgElementalResonance(takeOne(duel.sides, sideIndex), Element.Geo),
  play: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    const active = side.characters.at(side.activeIndex);
    if (active) addGcgShield(active, ENDURING_ROCK_SHIELD);
  },
};
