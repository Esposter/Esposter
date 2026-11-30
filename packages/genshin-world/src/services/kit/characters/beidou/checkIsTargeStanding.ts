import type { KitEffect } from "#src/models/kit/KitEffect";

// Whether an effect is the Thunderbeast's Targe of a character's, still standing: the Targe is her summon that follows
// The body on the field
export const checkIsTargeStanding = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === "summon" &&
  effect.isFollowing === true &&
  effect.combatant.characterId === characterId &&
  effect.secondsRemaining >= 0;
