import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { EnergyDropKind } from "#src/models/shared/EnergyDropKind";
import { addConstellation1Hits } from "#src/services/kit/characters/keqing/addConstellation1Hits";
import { addConstellation2Particle } from "#src/services/kit/characters/keqing/addConstellation2Particle";
import { addConstellation6Bonus } from "#src/services/kit/characters/keqing/addConstellation6Bonus";
import { checkIsConstellation4Reaction } from "#src/services/kit/characters/keqing/checkIsConstellation4Reaction";
import {
  CONSTELLATION_1,
  CONSTELLATION_2_PARTICLE_DELAY_ID,
  CONSTELLATION_4,
  CONSTELLATION_4_ATTACK_BONUS,
  CONSTELLATION_4_SECONDS,
} from "#src/services/kit/characters/keqing/constants";
import { collectKitEnergyDrops } from "#src/services/kit/collectKitEnergyDrops";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Thundering Penance, as the dump's Keqing_PermanentSkill_1 row (promote 1, param 5.0) and gcsim v2.47.2 (MIT)
// "keqing/asc.go" give it: from Ascension 1, the Lightning Stiletto's recast infuses her attacks with Electro for
// 5 seconds. Gcsim holds it 20 frames longer than the table's seconds, which stand
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/keqing/asc.go
const THUNDERING_PENANCE_ASCENSION = 1;
const THUNDERING_PENANCE_SECONDS = 5;
// Measured: gcsim v2.47.2 (MIT) keqing/asc.go, A4: Starward Sword gives Keqing 15% CRIT Rate and 15% Energy Recharge
// For 8 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/keqing/asc.go
const STARWARD_SWORD_ASCENSION = 4;
const STARWARD_SWORD_CRITICAL_RATE = 0.15;
const STARWARD_SWORD_ENERGY_RECHARGE = 0.15;
const STARWARD_SWORD_SECONDS = 8;

export const KEQING_CHARACTER_ID = 10_000_042;

// Keqing's behaviour: the Lightning Stiletto's recast, a second press of Stellar Restoration within its window, infuses
// Her attacks with Electro for the infusion's seconds as it starts, and adds Constellation 1's two Electro hits. From
// Ascension 4 Starward Sword gives her CRIT Rate and Energy Recharge. Constellations 1, 2, 4 and 6 are built, and her
// Other passives are not, as no kit event reaches a value the fetched sources give
export const createKeqingKitBehaviour = ({ kit }: KitRecordReader): KitBehaviour => {
  const [recastHit] = kit.elementalSkillChain?.followUps[0]?.hits ?? [];
  return {
    burst: {
      onStart: (context) => {
        const { activeCombatant: combatant, kitEffectState } = context;
        if (combatant.ascension >= STARWARD_SWORD_ASCENSION) {
          buffKitMember(kitEffectState, combatant.characterId, {
            amount: STARWARD_SWORD_CRITICAL_RATE,
            attribute: Attribute.CriticalRate,
            secondsRemaining: STARWARD_SWORD_SECONDS,
            source: "keqing-starward-sword-critical-rate",
          });
          buffKitMember(kitEffectState, combatant.characterId, {
            amount: STARWARD_SWORD_ENERGY_RECHARGE,
            attribute: Attribute.EnergyRecharge,
            secondsRemaining: STARWARD_SWORD_SECONDS,
            source: "keqing-starward-sword-energy-recharge",
          });
        }
        addConstellation6Bonus(context, "burst");
      },
    },
    chargedAttack: {
      hits: kit.chargedAttack.hits.map(() => ({ onStrike: addConstellation2Particle })),
      onStart: (context) => {
        addConstellation6Bonus(context, "charge");
      },
    },
    normalAttacks: kit.normalAttacks.map((normalAttack) => ({
      hits: normalAttack.hits.map(() => ({ onStrike: addConstellation2Particle })),
      onStart: (context: KitContext) => {
        addConstellation6Bonus(context, "attack");
      },
    })),
    onKitEvent: (event, context, combatant) => {
      const { kitEffectState } = context;
      // The particle lands as its delay runs out, of Electro, distributed by the party's energy as a drop is
      if (
        event.kind === KitEventKind.EffectExpired &&
        event.effect.kind === "status" &&
        event.effect.characterId === combatant.characterId &&
        event.effect.id === CONSTELLATION_2_PARTICLE_DELAY_ID
      )
        collectKitEnergyDrops(
          [{ count: event.effect.stacks ?? 0, element: Element.Electro, energyDropKind: EnergyDropKind.Particle }],
          undefined,
          context,
        );
      if (
        event.kind !== KitEventKind.ReactionTriggered ||
        combatant.constellationCount < CONSTELLATION_4 ||
        event.striker.characterId !== combatant.characterId
      )
        return;
      for (const reaction of event.reactions)
        if (checkIsConstellation4Reaction(reaction))
          buffKitMember(kitEffectState, combatant.characterId, {
            amount: CONSTELLATION_4_ATTACK_BONUS,
            attribute: Attribute.AttackPercent,
            secondsRemaining: CONSTELLATION_4_SECONDS,
            source: "keqing-constellation-4",
          });
    },
    skill: {
      onStart: (context) => {
        addConstellation6Bonus(context, "skill");
      },
    },
    skillChain: [
      {
        onStart: (context) => {
          const { activeCombatant: combatant, kitEffectState } = context;
          if (combatant.ascension >= THUNDERING_PENANCE_ASCENSION)
            addKitEffect(kitEffectState, {
              characterId: combatant.characterId,
              element: Element.Electro,
              kind: "infusion",
              secondsRemaining: THUNDERING_PENANCE_SECONDS,
            });
          if (recastHit && combatant.constellationCount >= CONSTELLATION_1) addConstellation1Hits(context, recastHit);
        },
      },
    ],
  };
};
