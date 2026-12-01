import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { RAINCUTTER_ID } from "#src/services/kit/characters/xingqiu/constants";

// Whether an effect is a character's Raincutter: its summon, from which the normal attacks of the character on the
// Field set off a wave
export const checkIsRaincutter = (effect: KitEffect, characterId: number): effect is KitSummon =>
  effect.kind === KitEffectKind.Summon && effect.id === RAINCUTTER_ID && effect.combatant.characterId === characterId;
