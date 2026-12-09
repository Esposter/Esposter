import type { KitContext } from "#src/models/kit/KitContext";

import { Element } from "#src/models/shared/Element";
import { INFUSION_CONSTELLATION, INFUSION_SECONDS } from "#src/services/kit/characters/kazuha/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Kazuha's Anemo infusion from Constellation 6 lasts for the seconds after each press, hold or slash that gives it
export const addInfusion = ({ activeCombatant: combatant, kitEffectState }: KitContext): void => {
  if (combatant.constellationCount < INFUSION_CONSTELLATION) return;
  addKitEffect(kitEffectState, {
    characterId: combatant.characterId,
    element: Element.Anemo,
    kind: KitEffectKind.Infusion,
    secondsRemaining: INFUSION_SECONDS,
  });
};
