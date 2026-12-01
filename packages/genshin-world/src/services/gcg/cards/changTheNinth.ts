import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { checkIsGcgElementalHit } from "#src/services/gcg/cards/checkIsGcgElementalHit";
import { drawGcgCards } from "#src/services/gcg/drawGcgCards";
import { takeOne } from "@esposter/shared";

const INSPIRATION_TO_DISCARD = 3;
const CARDS_TO_DRAW = 2;
// Chang the Ninth: after either side uses a Skill that deals Physical or Piercing DMG, or triggers an Elemental
// Reaction, it gains one Inspiration, once for the skill. At three Inspiration it is discarded, and its side draws two
// Cards
export const changTheNinth: GcgCardModule = {
  initialUsages: 1,
  onAnySkillUsed: ({ duel, sideIndex }, _skill, zoneCard, dealt) => {
    if (!dealt.some((hit) => !checkIsGcgElementalHit(hit) || hit.reaction !== undefined)) return;
    zoneCard.counter += 1;
    if (zoneCard.counter < INSPIRATION_TO_DISCARD) return;
    zoneCard.usages = 0;
    drawGcgCards(takeOne(duel.sides, sideIndex), CARDS_TO_DRAW, duel.rule.handCardLimit);
  },
};
