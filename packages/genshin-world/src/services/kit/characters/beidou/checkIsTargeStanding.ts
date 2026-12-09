import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is the Thunderbeast's Targe of a character's, still standing: the Targe is her summon that follows
// The body on the field
export const checkIsTargeStanding = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Summon &&
  effect.isFollowing === true &&
  effect.combatant.characterId === characterId &&
  effect.secondsRemaining >= 0;
