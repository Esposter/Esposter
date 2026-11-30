import type { KitContext } from "#src/models/kit/KitContext";

import { findKitStance } from "#src/services/kit/effects/findKitStance";

// Whether Zibai's Lunar Phase Shift stands on her. Spirit Steed's Stride costs no cooldown within it.
// Radiance alone gates it, as gcsim v2.47.2 has no Zibai to read a cooldown from, and the cooldown her cast left
// Running on the party does not hold it back
export const checkIsInLunarPhaseShift = ({ activeCombatant: { characterId }, kitEffectState }: KitContext): boolean =>
  findKitStance(kitEffectState.effects, characterId) !== undefined;
