import type { KitEffect } from "#src/models/kit/KitEffect";

import { Element } from "#src/models/shared/Element";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether Itto is the Raging Oni King: his burst's Geo conversion is on him
export const checkIsRagingOniKing = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some(
    (effect) =>
      effect.kind === KitEffectKind.Infusion &&
      effect.characterId === characterId &&
      effect.element === Element.Geo &&
      effect.isConverted === true,
  );
