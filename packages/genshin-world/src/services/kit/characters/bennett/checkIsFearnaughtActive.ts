import type { KitContext } from "#src/models/kit/KitContext";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { checkIsInKitField } from "#src/services/kit/effects/checkIsInKitField";

// Whether Bennett stands in a field of his own at Ascension 4, the condition Fearnaught's two effects read: Passion
// Overload's cooldown is halved, and Bennett is not launched by the Level 2 explosion
export const checkIsFearnaughtActive = ({ activeCombatant: combatant, body, kitEffectState }: KitContext): boolean =>
  combatant.ascension >= 4 &&
  kitEffectState.effects.some(
    (effect) =>
      effect.kind === KitEffectKind.Field &&
      effect.characterId === combatant.characterId &&
      checkIsInKitField(effect, body.position),
  );
