import type { GcgSkillModule } from "#src/models/gcg/GcgSkillModule";

import { Element } from "#src/models/shared/Element";
import { FROSTFLAKE_SEKI_NO_TO_ID } from "#src/services/gcg/cards/constants";
import { frostflakeSekiNoTo } from "#src/services/gcg/cards/frostflakeSekiNoTo";
import { createGcgSummonAfterDamage } from "#src/services/gcg/effects/createGcgSummonAfterDamage";

const SOUMETSU_DAMAGE = 4;

// Kamisato Art: Soumetsu, Ayaka's burst: 4 Cryo DMG, and a Frostflake Seki no To is summoned once the damage is dealt
// (the wiki's Kamisato Art: Soumetsu (Character Card Skill))
export const kamisatoArtSoumetsu: GcgSkillModule = {
  afterDamage: createGcgSummonAfterDamage(FROSTFLAKE_SEKI_NO_TO_ID, frostflakeSekiNoTo),
  getDamage: () => ({ damageType: Element.Cryo, value: SOUMETSU_DAMAGE }),
};
