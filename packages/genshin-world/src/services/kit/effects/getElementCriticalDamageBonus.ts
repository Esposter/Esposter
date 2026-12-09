import type { KitEffect } from "#src/models/kit/KitEffect";
import type { Element } from "#src/models/shared/Element";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The CRIT DMG a character's strikes of an element take from the effects on the field, summed over every effect that
// Gives it. A strike of no element takes none
export const getElementCriticalDamageBonus = (
  effects: readonly KitEffect[],
  characterId: number,
  element: Element | undefined,
): number =>
  element === undefined
    ? 0
    : effects.reduce(
        (bonus, effect) =>
          effect.kind === KitEffectKind.ElementCriticalDamage &&
          effect.characterId === characterId &&
          effect.element === element
            ? bonus + effect.amount
            : bonus,
        0,
      );
