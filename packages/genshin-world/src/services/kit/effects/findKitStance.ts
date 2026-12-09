import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStance } from "#src/models/kit/KitStance";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The stance a character's kit holds, if it holds one
export const findKitStance = (effects: readonly KitEffect[], characterId: number): KitStance | undefined =>
  effects.find(
    (effect): effect is KitStance => effect.kind === KitEffectKind.Stance && effect.characterId === characterId,
  );
