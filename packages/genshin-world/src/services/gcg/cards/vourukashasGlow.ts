import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { VOURUKASHAS_GLOW_TRIGGER_ID } from "#src/services/gcg/cards/constants";
import { drawGcgCards } from "#src/services/gcg/drawGcgCards";
import { healGcgCharacter } from "#src/services/gcg/effects/healGcgCharacter";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const VOURUKASHAS_GLOW_HEAL = 1;

// Vourukasha's Glow, an Artifact: after its character takes DMG and survives it, if she is active a card is drawn.
// Then, at the end phase, she heals 1 HP, once per round. The heal waits in the counter.
export const vourukashasGlow: GcgCardModule = {
  onDamageTaken: ({ characterIndex, duel, sideIndex }, zoneCard) => {
    const side = takeOne(duel.sides, sideIndex);
    // Its once-per-Round effect, keyed by the id of the skill that gives it
    if (!recordGcgRoundUse(side, VOURUKASHAS_GLOW_TRIGGER_ID)) return;
    if (characterIndex === side.activeIndex) drawGcgCards(side, 1, duel.rule.handCardLimit);
    zoneCard.counter = 1;
  },
  onEndPhase: ({ characterIndex, duel, sideIndex }, zoneCard) => {
    if (zoneCard.counter > 0 && characterIndex !== undefined) {
      zoneCard.counter = 0;
      const character = takeOne(duel.sides, sideIndex).characters.at(characterIndex);
      if (character) healGcgCharacter(character, VOURUKASHAS_GLOW_HEAL);
    }
    return undefined;
  },
};
