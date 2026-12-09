import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { gainKitResource } from "#src/services/kit/effects/gainKitResource";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { spendKitResource } from "#src/services/kit/effects/spendKitResource";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const NEFER_CHARACTER_ID = 10_000_122;
// The Verdant Dew a Shadow Dance holds, and the Phantasm Performances it has played, which end the state at three
export const VERDANT_DEW_STATUS_ID = "verdant-dew";
const PHANTASM_PERFORMANCE_STATUS_ID = "phantasm-performance";
const PHANTASM_PERFORMANCES_PER_SHADOW_DANCE = 3;
// The Verdant Dew a Shadow Dance starts with is the wiki's "Two initial charges".
// The record's charges are the most it holds.
const INITIAL_VERDANT_DEW = 2;
// Nefer's behaviour: Senet Strategy: Dance of a Thousand Nights enters Shadow Dance for her record's seconds, with two
// Verdant Dew held of at most her record's charges, where her Charged Attack is Phantasm Performance, a stance of its
// Own seven hits. Each Phantasm Performance starts only with a Verdant Dew held, spends one as it starts, and the third
// Ends the state. Her strikes, skill hits, plunges and burst's hits are her record's alone, and her frames and areas
// Are provisional, read from Borrowed donors' gcsim hitmarks and areas.
// Not built, each waiting on its own rule: the Verdant Dew a Shadow Dance gains, whose Slither base amount the wiki
// Does not give, and the Lunar-Bloom gain of her fourth passive; the burst's use of charges, since the wiki's burst
// Spends veils of Falsehood, not Verdant Dew; Constellation 1's Lunar-Bloom base DMG; Constellation 2 needs the
// Ascension talent A Wager of Moonlight's veil of Falsehood, which the kit does not build; Constellation 4 needs the
// Shadow Dance Charged Attack with Verdant Dew; and Constellation 6 needs the Shadow Dance Charged Attack and Phantasm
// Performance
export const createNeferKitBehaviour = ({ readParameter, readStance }: KitRecordReader): KitBehaviour => {
  const shadowDanceSeconds = readParameter("shadowDanceSeconds");
  const maxVerdantDew = readParameter("phantasmPerformanceCharges");
  const phantasmPerformance = readStance("phantasmPerformance", {
    chargedAttack: {
      canStart: ({ activeCombatant: { characterId }, kitEffectState }) =>
        countKitResource(kitEffectState.effects, characterId, VERDANT_DEW_STATUS_ID) > 0,
      onStart: ({ activeCombatant: { characterId }, kitEffectState }) => {
        gainKitResource(kitEffectState, characterId, VERDANT_DEW_STATUS_ID, -1, maxVerdantDew);
        const performances = gainKitResource(
          kitEffectState,
          characterId,
          PHANTASM_PERFORMANCE_STATUS_ID,
          1,
          PHANTASM_PERFORMANCES_PER_SHADOW_DANCE,
        );
        if (performances >= PHANTASM_PERFORMANCES_PER_SHADOW_DANCE)
          removeKitEffects(
            kitEffectState,
            (effect) => effect.kind === KitEffectKind.Stance && effect.characterId === characterId,
          );
      },
    },
  });
  const shadowDance: KitActionBehaviour = {
    onStart: ({ activeCombatant: combatant, kitEffectState }) => {
      const { characterId } = combatant;
      spendKitResource(kitEffectState, characterId, PHANTASM_PERFORMANCE_STATUS_ID);
      spendKitResource(kitEffectState, characterId, VERDANT_DEW_STATUS_ID);
      gainKitResource(kitEffectState, characterId, VERDANT_DEW_STATUS_ID, INITIAL_VERDANT_DEW, maxVerdantDew);
      enterKitStance(kitEffectState, combatant, phantasmPerformance, shadowDanceSeconds);
    },
  };
  return { skill: shadowDance };
};
