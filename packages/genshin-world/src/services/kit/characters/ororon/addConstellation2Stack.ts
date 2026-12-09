import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import {
  CONSTELLATION_2_MAXIMUM,
  CONSTELLATION_2_SOURCE,
  CONSTELLATION_2_STACK,
} from "#src/services/kit/characters/ororon/constants";
import { CONSTELLATION_2 } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const addConstellation2Stack = ({ kitEffectState }: KitContext, { combatant }: KitStrike): void => {
  if (combatant.constellationCount < CONSTELLATION_2) return;
  const earlier = kitEffectState.effects.find(
    (effect): effect is KitBuff =>
      effect.kind === KitEffectKind.Buff &&
      effect.characterId === combatant.characterId &&
      effect.source === CONSTELLATION_2_SOURCE,
  );
  if (earlier === undefined) return;
  addKitEffect(kitEffectState, {
    ...earlier,
    amount: Math.min(earlier.amount + CONSTELLATION_2_STACK, CONSTELLATION_2_MAXIMUM),
  });
};
