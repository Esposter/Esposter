import type { ElementalState } from "#src/models/combat/ElementalState";
import type { Reaction } from "#src/models/combat/Reaction";

import { AuraType } from "#src/models/combat/AuraType";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { applyBurningInternalCooldown } from "#src/services/combat/aura/applyBurningInternalCooldown";
import { applyElement } from "#src/services/combat/aura/applyElement";
import { checkIsElectroCharged } from "#src/services/combat/aura/checkIsElectroCharged";
import {
  BURNING_TICK_SECONDS,
  ELECTRO_CHARGED_FINAL_TICK_SECONDS,
  ELECTRO_CHARGED_TICK_SECONDS,
} from "#src/services/combat/aura/constants";
import { decayAuras } from "#src/services/combat/aura/decayAuras";
import { tickElectroCharged } from "#src/services/combat/aura/tickElectroCharged";

// A target's elements some seconds on, written in place, and the reactions those seconds bring pushed onto
// `reactions`, so a quiet step allocates nothing. The auras decay from one tick to the next: Electro-Charged ticks each
// Second, and once an aura decays out from under it, a last time if half a second has passed since the one before;
// Burning ticks each quarter second, its Pyro applied to the target itself under Burning's internal cooldown. Electro
// And Hydro lying together as Lunar-Charged tick nothing here, and are Lunar-Charged no longer once either is gone
export const advanceElementalState = (state: ElementalState, deltaSeconds: number, reactions: Reaction[]): void => {
  const { auraTypeAuraMap } = state;
  const endSeconds = state.seconds + deltaSeconds;
  while (state.seconds < endSeconds) {
    const wasElectroCharged = checkIsElectroCharged(auraTypeAuraMap) && !state.isLunarCharged;
    const electroChargedTickSeconds = wasElectroCharged
      ? state.electroChargedSeconds + ELECTRO_CHARGED_TICK_SECONDS
      : Infinity;
    const burningTickSeconds = auraTypeAuraMap.has(AuraType.Burning)
      ? state.burningSeconds + BURNING_TICK_SECONDS
      : Infinity;
    const seconds = Math.min(endSeconds, electroChargedTickSeconds, burningTickSeconds);
    decayAuras(auraTypeAuraMap, seconds - state.seconds);
    state.seconds = seconds;
    if (!checkIsElectroCharged(auraTypeAuraMap)) state.isLunarCharged = false;
    const isElectroCharged = checkIsElectroCharged(auraTypeAuraMap) && !state.isLunarCharged;
    if (isElectroCharged && seconds === electroChargedTickSeconds) {
      state.electroChargedSeconds = seconds;
      reactions.push(tickElectroCharged(auraTypeAuraMap));
    } else if (
      wasElectroCharged &&
      !isElectroCharged &&
      seconds - state.electroChargedSeconds >= ELECTRO_CHARGED_FINAL_TICK_SECONDS
    )
      reactions.push(tickElectroCharged(auraTypeAuraMap));

    if (!auraTypeAuraMap.has(AuraType.Burning) || seconds !== burningTickSeconds) continue;
    state.burningSeconds = seconds;
    const pyroGauge = applyBurningInternalCooldown(state);
    reactions.push(
      { element: Element.Pyro, reactionType: ReactionType.Burning, spreadGauge: pyroGauge },
      ...applyElement(state, Element.Pyro, pyroGauge, { auraDecayRateScale: 1 }),
    );
  }
};
