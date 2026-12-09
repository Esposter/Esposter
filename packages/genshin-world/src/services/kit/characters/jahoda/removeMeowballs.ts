import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { MEOWBALL_FIELD_ID } from "#src/services/kit/characters/jahoda/constants";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Ends the Meowballs still running, as gcsim's Skill and drain end their ticks
export const removeMeowballs = (kitEffectState: KitEffectState): void => {
  removeKitEffects(kitEffectState, (effect) => effect.kind === KitEffectKind.Field && effect.id === MEOWBALL_FIELD_ID);
};
