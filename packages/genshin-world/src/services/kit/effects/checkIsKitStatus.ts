import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is a status of a character under an id
export const checkIsKitStatus = (effect: KitEffect, characterId: number, id: string): boolean =>
  effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === id;
