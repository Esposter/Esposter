import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { BOUNDLESS_BLESSING_CLOCK_ID, BOUNDLESS_BLESSING_ID } from "#src/services/weapon/passives/constants";

// Drops the stacks, their buffs and the clock that adds them from the wielder, which a swap off the field or a fall
// Does
export const clearBoundlessBlessing = (kitEffectState: KitEffectState, characterId: number): void => {
  removeKitEffects(
    kitEffectState,
    (effect) =>
      (effect.kind === "field" && effect.characterId === characterId && effect.id === BOUNDLESS_BLESSING_CLOCK_ID) ||
      (effect.kind === "status" && effect.characterId === characterId && effect.id === BOUNDLESS_BLESSING_ID) ||
      (effect.kind === "buff" && effect.characterId === characterId && effect.source === BOUNDLESS_BLESSING_ID),
  );
};
