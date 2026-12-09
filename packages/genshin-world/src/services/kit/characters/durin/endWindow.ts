import type { KitContext } from "#src/models/kit/KitContext";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The recasts end the window's stance, as gcsim deletes the window when either is cast
export const endWindow = ({ activeCombatant: combatant, kitEffectState }: KitContext): void => {
  for (const effect of kitEffectState.effects)
    if (effect.kind === KitEffectKind.Stance && effect.characterId === combatant.characterId)
      effect.secondsRemaining = 0;
};
