import type { KitAction } from "#src/models/kit/KitAction";
import type { KitContext } from "#src/models/kit/KitContext";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The summons on the team that coordinate with the character on the field, each set going from that character's body as
// It starts one of its normal attacks. Any other action sets none of them going
export const coordinateKitSummons = (action: KitAction, context: KitContext): void => {
  if (!context.activeCombatant.kit.normalAttacks.includes(action)) return;
  for (const effect of context.kitEffectState.effects)
    if (effect.kind === KitEffectKind.Summon) effect.onNormalAttackStart?.(context);
};
