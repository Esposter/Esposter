import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { LUCKY_DOGS_SILVER_CIRCLET_ID } from "#src/services/gcg/cards/constants";
import { healGcgCharacter } from "#src/services/gcg/effects/healGcgCharacter";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const HEAL_VALUE = 2;
// Lucky Dog's Silver Circlet, an artifact: once a Round, after the character it is equipped to uses an Elemental Skill,
// That character heals for 2 HP. The skill reaches it only from the active character's equipment, so the user is the
// One it is on
export const luckyDogsSilverCirclet: GcgCardModule = {
  onSkillUsed: ({ characterIndex, duel, sideIndex }, skill) => {
    const side = takeOne(duel.sides, sideIndex);
    if (skill.kind !== GcgSkillKind.ElementalSkill) return;
    const character = characterIndex === undefined ? undefined : side.characters.at(characterIndex);
    if (!character) return;
    if (!recordGcgRoundUse(side, LUCKY_DOGS_SILVER_CIRCLET_ID)) return;
    healGcgCharacter(character, HEAL_VALUE);
  },
};
