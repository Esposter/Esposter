import type { GcgSkillModule } from "#src/models/gcg/GcgSkillModule";

import { Element } from "#src/models/shared/Element";
import { chonghuaFrostField } from "#src/services/gcg/cards/chonghuaFrostField";
import { CHONGHUA_FROST_FIELD_ID } from "#src/services/gcg/cards/constants";
import { placeGcgZoneCard } from "#src/services/gcg/effects/placeGcgZoneCard";
import { takeOne } from "@esposter/shared";

// Chonghua's Layered Frost, Chongyun's elemental skill: 3 Cryo DMG, and a Chonghua Frost Field is created once the
// Damage is dealt (the wiki's Chonghua's Layered Frost (Character Card Skill))
const CHONGHUAS_LAYERED_FROST_DAMAGE = 3;

export const chonghuasLayeredFrost: GcgSkillModule = {
  afterDamage: ({ duel, sideIndex }) => {
    placeGcgZoneCard(takeOne(duel.sides, sideIndex).onstages, CHONGHUA_FROST_FIELD_ID, chonghuaFrostField);
  },
  getDamage: () => ({ damageType: Element.Cryo, value: CHONGHUAS_LAYERED_FROST_DAMAGE }),
};
