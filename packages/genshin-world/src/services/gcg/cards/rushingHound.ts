import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";
import {
  GENERALS_WAR_BANNER_ID,
  GOROU_ID,
  INUZAKA_ALL_ROUND_DEFENSE_SKILL_ID,
  RUSHING_HOUND_ID,
} from "#src/services/gcg/cards/constants";
import { drawGcgCards } from "#src/services/gcg/drawGcgCards";
import { createGcgTalentCard } from "#src/services/gcg/effects/createGcgTalentCard";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

// Rushing Hound: Swift as the Wind, Gorou's Talent: it is equipped to her and uses her Elemental Skill at once. While
// It is on her, a skill of her side that deals Geo DMG draws a card while a General's War Banner is in play, once per
// Round
export const rushingHound: GcgCardModule = {
  ...createGcgTalentCard(GOROU_ID, INUZAKA_ALL_ROUND_DEFENSE_SKILL_ID),
  onAnySkillUsed: (context, _skill, _zoneCard, dealt) => {
    if (context.sideIndex !== context.userSideIndex || !dealt.some(({ damageType }) => damageType === Element.Geo))
      return;
    const side = takeOne(context.duel.sides, context.sideIndex);
    if (!side.onstages.some(({ cardId }) => cardId === GENERALS_WAR_BANNER_ID)) return;
    if (!recordGcgRoundUse(side, RUSHING_HOUND_ID)) return;
    drawGcgCards(side, 1, context.duel.rule.handCardLimit);
  },
};
