import type { KitEffect } from "#src/models/kit/KitEffect";

import { Element } from "#src/models/shared/Element";

// Whether Itto is the Raging Oni King: his burst's Geo conversion is on him
export const checkIsRagingOniKing = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some(
    (effect) =>
      effect.kind === "infusion" &&
      effect.characterId === characterId &&
      effect.element === Element.Geo &&
      effect.isConverted === true,
  );
