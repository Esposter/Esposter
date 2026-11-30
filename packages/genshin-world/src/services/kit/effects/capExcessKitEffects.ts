import type { KitEffect } from "#src/models/kit/KitEffect";

// Caps the seconds left on each effect checkIsKind takes but the newest keptCount of them, which keep their own
export const capExcessKitEffects = (
  effects: readonly KitEffect[],
  checkIsKind: (effect: KitEffect) => boolean,
  keptCount: number,
  seconds: number,
): void => {
  for (const effect of effects.filter((kitEffect) => checkIsKind(kitEffect)).slice(0, -keptCount))
    effect.secondsRemaining = Math.min(effect.secondsRemaining, seconds);
};
