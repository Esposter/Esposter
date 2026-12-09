import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import { GcgNation } from "#src/services/gcg/GcgNation";
import { takeOne } from "@esposter/shared";

const INAZUMA_CHARACTERS_NEEDED = 2;
// Thunder and Eternity: every Elemental Die of the side becomes an Unaligned die, which an Omni die is, and the card is
// Played only with two Inazuman characters on the side, the deck's two that the card needs
export const thunderAndEternity: GcgCardModule = {
  checkIsPlayable: ({ duel, sideIndex }) =>
    takeOne(duel.sides, sideIndex).characters.filter(({ character }) => character.nation === GcgNation.Inazuma)
      .length >= INAZUMA_CHARACTERS_NEEDED,
  play: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    side.dice = side.dice.map(() => GcgDieFace.Omni);
  },
};
