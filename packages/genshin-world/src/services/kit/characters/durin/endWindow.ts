import type { KitContext } from "#src/models/kit/KitContext";

// The recasts end the window's stance, as gcsim deletes the window when either is cast
export const endWindow = ({ activeCombatant: combatant, kitEffectState }: KitContext): void => {
  for (const effect of kitEffectState.effects)
    if (effect.kind === "stance" && effect.characterId === combatant.characterId) effect.secondsRemaining = 0;
};
