import type { KitEffect } from "#src/models/kit/KitEffect";

// Whether an effect is a status of a character under an id
export const checkIsKitStatus = (effect: KitEffect, characterId: number, id: string): boolean =>
  effect.kind === "status" && effect.characterId === characterId && effect.id === id;
