import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { countKitStatusStacks } from "#src/services/kit/effects/countKitStatusStacks";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { takeOne } from "@esposter/shared";

const WAX_AND_WANE_ID = "waxAndWane";
const WAX_AND_WANE_COOLDOWN_ID = "waxAndWaneCooldown";
const WAX_AND_WANE_DECAY_ID = "waxAndWaneDecay";
// The most stacks Wax and Wane holds, as its text gives
const WAX_AND_WANE_MAXIMUM_STACKS = 5;
// Full Circle at its rank: an Elemental Reaction, by any character, gains a stack of Wax and Wane, once every cooldown,
// Up to five. Each stack raises Elemental Mastery by the rank's first amount and lowers ATK by the second. Each decay
// Seconds that go by without a reaction lose a stack, and a reaction restarts the count. The stacks count whether or
// Not the wielder is on the field
export const createFullCirclePassiveModule = (params: number[]): PassiveModule => {
  const attackPercent = takeOne(params, 0);
  const elementalMastery = takeOne(params, 1);
  const cooldownSeconds = takeOne(params, 2);
  const decaySeconds = takeOne(params, 3);
  return {
    getPassiveBonuses: ({ characterId }, _healthShare, _deployedCombatants, effects) => {
      const stacks = countKitStatusStacks(effects, characterId, WAX_AND_WANE_ID);
      if (stacks === 0) return [];
      return [
        { amount: stacks * elementalMastery, attribute: Attribute.ElementalMastery },
        { amount: stacks * attackPercent, attribute: Attribute.AttackPercent },
      ];
    },
    onKitEvent: (event, { kitEffectState }, { characterId }) => {
      if (event.kind === KitEventKind.ReactionTriggered) {
        addKitStatus(kitEffectState, characterId, { id: WAX_AND_WANE_DECAY_ID, secondsRemaining: decaySeconds });
        if (
          startKitCooldown(kitEffectState, characterId, WAX_AND_WANE_COOLDOWN_ID, cooldownSeconds) &&
          countKitStatusStacks(kitEffectState.effects, characterId, WAX_AND_WANE_ID) < WAX_AND_WANE_MAXIMUM_STACKS
        )
          addKitStatus(kitEffectState, characterId, {
            id: WAX_AND_WANE_ID,
            secondsRemaining: Number.POSITIVE_INFINITY,
            stacks: countKitStatusStacks(kitEffectState.effects, characterId, WAX_AND_WANE_ID) + 1,
          });
        return;
      }
      if (
        event.kind !== KitEventKind.EffectExpired ||
        event.effect.kind !== KitEffectKind.Status ||
        event.effect.characterId !== characterId ||
        event.effect.id !== WAX_AND_WANE_DECAY_ID
      )
        return;
      const stacks = countKitStatusStacks(kitEffectState.effects, characterId, WAX_AND_WANE_ID);
      if (stacks === 0) return;
      addKitStatus(kitEffectState, characterId, {
        id: WAX_AND_WANE_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
        stacks: stacks - 1,
      });
      if (stacks > 1)
        addKitStatus(kitEffectState, characterId, { id: WAX_AND_WANE_DECAY_ID, secondsRemaining: decaySeconds });
    },
  };
};
