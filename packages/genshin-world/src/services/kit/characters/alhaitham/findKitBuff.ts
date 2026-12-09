import type { Attribute } from "#src/models/character/Attribute";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The buff of a character's attribute from a source the team holds
export const findKitBuff = (
  effects: readonly KitEffect[],
  characterId: number,
  attribute: Attribute,
  source: string,
): KitBuff | undefined =>
  effects.find(
    (effect): effect is KitBuff =>
      effect.kind === KitEffectKind.Buff &&
      effect.characterId === characterId &&
      effect.attribute === attribute &&
      effect.source === source,
  );
