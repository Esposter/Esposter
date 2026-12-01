import type { KitContext } from "#src/models/kit/KitContext";
import type { GroundPoint } from "genshin-engine";

import { checkIsPickedUp } from "#src/services/kit/checkIsPickedUp";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";

// The pick-ups the body of the character on the field stands within reach of, picked up once each may be: each is taken
// Off the team's effects, so it never runs out and its kit hears no EffectExpired for it, then does what picking it up
// Does, in the order the team's effects hold them
export const pickUpKitPickUps = (context: KitContext, body: GroundPoint): void => {
  const { kitEffectState } = context;
  const pickUps = kitEffectState.effects.filter((effect) => checkIsPickedUp(effect, body));
  if (pickUps.length === 0) return;
  removeKitEffects(kitEffectState, (effect) => checkIsPickedUp(effect, body));
  for (const pickUp of pickUps) pickUp.onPickedUp(context, pickUp);
};
