import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import { I_HAVENT_LOST_YET_ID } from "#src/services/gcg/cards/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { createGcgDice } from "#src/services/gcg/effects/createGcgDice";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

// I Haven't Lost Yet!: playable only once one of its side's characters is defeated this round, and once a round. It
// Creates an Omni die, and the active character gains one energy
export const iHaventLostYet: GcgCardModule = {
  checkIsPlayable: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    return side.hasDefeatedCharacter === true && checkIsGcgRoundUseLeft(side, I_HAVENT_LOST_YET_ID);
  },
  play: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    recordGcgRoundUse(side, I_HAVENT_LOST_YET_ID);
    createGcgDice(side, GcgDieFace.Omni, 1);
    const active = side.characters.at(side.activeIndex);
    if (active) active.energy = Math.min(active.character.maxEnergy, active.energy + 1);
  },
};
