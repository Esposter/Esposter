import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { Element } from "#src/models/shared/Element";

// Whether Itto is the Raging Oni King: his burst's Geo conversion is on him
export const checkIsRagingOniKing = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some(
    (effect) =>
      effect.kind === KitEffectKind.Infusion &&
      effect.characterId === characterId &&
      effect.element === Element.Geo &&
      effect.isConverted === true,
  );
