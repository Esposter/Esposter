import type { Kit } from "#src/models/kit/Kit";
import type { KitEvent } from "#src/models/kit/KitEvent";
import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { sumHookValues } from "#src/services/kit/sumHookValues";
import { sumKitBonuses } from "#src/services/kit/sumKitBonuses";

// A character's kit with passive modules answering beside it: each hook the kit has runs first and then each module's,
// Its step among them, so the kit's own passives come before a weapon's or a set's. A module hears only the events
// `answersEvent` takes
export const getPassiveKit = (
  kit: Kit,
  passiveModules: readonly PassiveModule[],
  answersEvent: (event: KitEvent) => boolean = () => true,
): Kit => {
  const sources = [kit, ...passiveModules];
  return {
    ...kit,
    getChargedAttackStaminaMultiplier: (context) =>
      (kit.getChargedAttackStaminaMultiplier?.(context) ?? 1) *
      passiveModules.reduce(
        (product, passive) => product * (passive.getChargedAttackStaminaMultiplier?.(context) ?? 1),
        1,
      ),
    getConversionBonuses: (combatant, healthShare) =>
      sources.flatMap(({ getConversionBonuses }) => getConversionBonuses?.(combatant, healthShare) ?? []),
    getPartyReactionBonus: (member, reaction, context) =>
      sumKitBonuses(
        {},
        sources.map(({ getPartyReactionBonus }) => getPartyReactionBonus?.(member, reaction, context)),
      ),
    getPartyStrikeBonus: (member, strike, enemy, party, effects, characterIdCombatantMap) =>
      sumKitBonuses(
        {},
        sources.map(({ getPartyStrikeBonus }) =>
          getPartyStrikeBonus?.(member, strike, enemy, party, effects, characterIdCombatantMap),
        ),
      ),
    getPassiveBonuses: (combatant, healthShare, deployedCombatants, effects) =>
      sources.flatMap(
        ({ getPassiveBonuses }) => getPassiveBonuses?.(combatant, healthShare, deployedCombatants, effects) ?? [],
      ),
    getStrikeAdditiveBaseDamageBonus: (strike, enemy, party, effects, characterIdCombatantMap) =>
      sumHookValues(
        sources.map((source) =>
          source.getStrikeAdditiveBaseDamageBonus?.(strike, enemy, party, effects, characterIdCombatantMap),
        ),
      ),
    getStrikeCriticalRateBonus: (strike, enemy, party, effects) =>
      sumHookValues(sources.map((source) => source.getStrikeCriticalRateBonus?.(strike, enemy, party, effects))),
    getStrikeDamageBonus: (strike, enemy, party, effects) =>
      sumHookValues(sources.map((source) => source.getStrikeDamageBonus?.(strike, enemy, party, effects))),
    onKitEvent: (event, context, combatant) => {
      kit.onKitEvent?.(event, context, combatant);
      if (!answersEvent(event)) return;
      for (const { onKitEvent } of passiveModules) onKitEvent?.(event, context, combatant);
    },
    onStep: (context, combatant, stepSeconds) => {
      kit.onStep?.(context, combatant, stepSeconds);
      for (const { onStep } of passiveModules) onStep?.(context, combatant, stepSeconds);
    },
  };
};
