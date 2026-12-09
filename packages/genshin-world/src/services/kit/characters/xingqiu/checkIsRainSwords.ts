import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is a character's Rain Swords: its summon that follows the body on the field
export const checkIsRainSwords = (effect: KitEffect, characterId: number): effect is KitSummon =>
  effect.kind === KitEffectKind.Summon && effect.isFollowing === true && effect.combatant.characterId === characterId;
