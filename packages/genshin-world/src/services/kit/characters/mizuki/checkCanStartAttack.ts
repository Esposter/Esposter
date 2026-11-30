import type { KitContext } from "#src/models/kit/KitContext";

import { DREAMDRIFTER_STATUS_ID } from "#src/services/kit/characters/mizuki/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// While the state lasts she starts no attack, plunge or charged attack, as gcsim's ActionReady allows only her swap,
// Dash and burst. Each of her attacks and plunges, and the collision her plunge strikes, carries the check as its own
// Gate
export const checkCanStartAttack = ({ activeCombatant, kitEffectState }: KitContext): boolean =>
  !checkIsKitStatusActive(kitEffectState.effects, activeCombatant.characterId, DREAMDRIFTER_STATUS_ID);
