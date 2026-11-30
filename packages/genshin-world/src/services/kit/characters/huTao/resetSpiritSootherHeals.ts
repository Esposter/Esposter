import type { KitContext } from "#src/models/kit/KitContext";

import { SPIRIT_SOOTHER_HEAL_RESOURCE } from "#src/services/kit/characters/huTao/constants";
import { spendKitResource } from "#src/services/kit/effects/spendKitResource";

// A cast of Spirit Soother starts its count of heals again
export const resetSpiritSootherHeals = ({ activeCombatant, kitEffectState }: KitContext) => {
  spendKitResource(kitEffectState, activeCombatant.characterId, SPIRIT_SOOTHER_HEAL_RESOURCE);
};
