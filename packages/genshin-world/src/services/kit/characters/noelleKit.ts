import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  COMBAT_MAID_CHARGED_ATTACK_DAMAGE_BONUS,
  COMBAT_MAID_CHARGED_ATTACK_STAMINA_MULTIPLIER,
  COMBAT_MAID_CONSTELLATION,
  DEVOTION_ASCENSION,
  DEVOTION_COOLDOWN_SECONDS,
  DEVOTION_COOLDOWN_STATUS_ID,
  DEVOTION_DEFENSE_MULTIPLIER,
  DEVOTION_HEALTH_SHARE,
  DEVOTION_SECONDS,
  I_GOT_YOUR_BACK_CONSTELLATION,
  MUST_BE_SPOTLESS_CONSTELLATION,
  MUST_BE_SPOTLESS_DEFENSE_SHARE,
  MUST_BE_SPOTLESS_STATUS_ID,
  SWEEPING_TIME_SOURCE,
  TO_BE_CLEANED_CONSTELLATION,
} from "#src/services/kit/characters/noelle/constants";
import { createCountedAttack } from "#src/services/kit/characters/noelle/createCountedAttack";
import { extendSweepingTime } from "#src/services/kit/characters/noelle/extendSweepingTime";
import { resetAscension4Count } from "#src/services/kit/characters/noelle/resetAscension4Count";
import { ASCENSION_4 } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { getKitDefense } from "#src/services/kit/effects/getKitDefense";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getPartyMember } from "#src/services/party/getPartyMember";

export const NOELLE_CHARACTER_ID = 10_000_034;
// Noelle's behaviour: Breastplate's heal on a hit of her attacks and her press while the shield stands rolls at the
// Table's chance, certain from one constellation under Sweeping Time. Breastplate shields her from her DEF for the
// Table's seconds, exploding as it ends from four constellations, and Sweeping Time adds a share of her DEF to her ATK,
// Which Constellation 6 raises by half her DEF again, and extends by a second for each enemy she defeats, 10 seconds
// At most. It converts her attacks to Geo for the table's seconds past its start. Ascension 1's Devotion shield and
// Ascension 4's skill cooldown cut are built. The charged attack is one cycle of its spin and its final slash
// From Ascension 4, each fourth normal attack or charged attack that strikes an enemy cuts the skill's cooldown by a
// Second, counting each attack once on the first enemy it strikes, and a skill restarts the count, as
// Gcsim's makeA4CB does
export const createNoelleKitBehaviour = ({
  kit,
  readHit,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const breastplateHealChance = readParameter("breastplateHealChance");
  const shieldFlatHealth = readParameter("breastplateShieldFlatHealth");
  const shieldDefenseShare = readParameter("breastplateShieldDefenseShare");
  const shieldSeconds = readParameter("breastplateShieldSeconds");
  const sweepingTimeSeconds = readParameter("sweepingTimeSeconds") + readSeconds("sweepingTimeStart");
  const sweepingTimeDefenseShare = readParameter("sweepingTimeAttackDefenseShare");
  const toBeCleanedHit = readHit("toBeCleaned");
  // Sweeping Time's Geo infusion is up on Noelle while her burst's effects stand, which I Got Your Back's chance reads
  const breastplateHealBehaviour: KitHitBehaviour = {
    healPartyChance: (striker, effects) =>
      striker.constellationCount >= I_GOT_YOUR_BACK_CONSTELLATION &&
      effects.some(
        (effect) =>
          effect.kind === KitEffectKind.Infusion &&
          effect.characterId === striker.characterId &&
          effect.element === Element.Geo,
      )
        ? 1
        : breastplateHealChance,
  };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, characterIdCombatantMap, kitEffectState, party }) => {
        const hasMustBeSpotless = combatant.constellationCount >= MUST_BE_SPOTLESS_CONSTELLATION;
        const defense = getKitDefense(combatant, kitEffectState.effects, party, characterIdCombatantMap);
        buffKitMember(kitEffectState, combatant.characterId, {
          amount:
            sweepingTimeDefenseShare * defense + (hasMustBeSpotless ? MUST_BE_SPOTLESS_DEFENSE_SHARE * defense : 0),
          attribute: Attribute.Attack,
          secondsRemaining: sweepingTimeSeconds,
          source: SWEEPING_TIME_SOURCE,
        });
        if (hasMustBeSpotless)
          addKitStatus(kitEffectState, combatant.characterId, {
            id: MUST_BE_SPOTLESS_STATUS_ID,
            secondsRemaining: Number.POSITIVE_INFINITY,
            stacks: 0,
          });
        addKitEffect(kitEffectState, {
          characterId: combatant.characterId,
          element: Element.Geo,
          isConverted: true,
          kind: KitEffectKind.Infusion,
          secondsRemaining: sweepingTimeSeconds,
        });
      },
    },
    chargedAttack: createCountedAttack(breastplateHealBehaviour, kit.chargedAttack.hits.length),
    // Combat Maid's stamina cut and DMG bonus on her Charged Attacks, from Constellation 2
    getChargedAttackStaminaMultiplier: ({ activeCombatant: combatant }) =>
      combatant.constellationCount >= COMBAT_MAID_CONSTELLATION ? COMBAT_MAID_CHARGED_ATTACK_STAMINA_MULTIPLIER : 1,
    getStrikeDamageBonus: ({ attackTag, combatant }) =>
      combatant.constellationCount >= COMBAT_MAID_CONSTELLATION && attackTag === AttackTag.ChargedAttack
        ? COMBAT_MAID_CHARGED_ATTACK_DAMAGE_BONUS
        : 0,
    normalAttacks: kit.normalAttacks.map(({ hits }) => createCountedAttack(breastplateHealBehaviour, hits.length)),
    onKitEvent: (event, context, combatant) => {
      const { activeCombatant, characterIdCombatantMap, kitEffectState, party } = context;
      if (event.kind === KitEventKind.EnemyDefeated) {
        if (
          combatant.constellationCount >= MUST_BE_SPOTLESS_CONSTELLATION &&
          event.striker?.characterId === combatant.characterId
        )
          extendSweepingTime(kitEffectState, combatant.characterId);
        return;
      }
      // A drain by a kit, unlike an enemy's strike, names its source, as Devotion's drain does
      if (
        event.kind !== KitEventKind.HealthChanged ||
        event.healthShare >= 0 ||
        event.sourceCharacterId === undefined ||
        event.characterId !== activeCombatant.characterId ||
        combatant.ascension < DEVOTION_ASCENSION ||
        getPartyMember(party, activeCombatant.characterId).healthShare >= DEVOTION_HEALTH_SHARE
      )
        return;
      if (
        !startKitCooldown(kitEffectState, combatant.characterId, DEVOTION_COOLDOWN_STATUS_ID, DEVOTION_COOLDOWN_SECONDS)
      )
        return;
      castKitShield(context, combatant.characterId, {
        element: Element.Cryo,
        health:
          DEVOTION_DEFENSE_MULTIPLIER *
          getKitDefense(combatant, kitEffectState.effects, party, characterIdCombatantMap),
        secondsRemaining: DEVOTION_SECONDS,
      });
    },
    skill: {
      hits: [breastplateHealBehaviour],
      onStart: (context) => {
        const { activeCombatant: combatant, characterIdCombatantMap, kitEffectState, party } = context;
        // A skill restarts Ascension 4's count, as gcsim's skill does
        if (combatant.ascension >= ASCENSION_4) resetAscension4Count(kitEffectState, combatant.characterId);
        const defense = getKitDefense(combatant, kitEffectState.effects, party, characterIdCombatantMap);
        castKitShield(context, combatant.characterId, {
          element: Element.Geo,
          // To Be Cleaned's explosion is priced by Noelle as she stood when she cast the shield, and lands on the
          // Character on the field as the shield ends, whoever holds it then
          ...(combatant.constellationCount >= TO_BE_CLEANED_CONSTELLATION && {
            explosion: { combatant, hit: toBeCleanedHit },
          }),
          health: shieldFlatHealth + shieldDefenseShare * defense,
          secondsRemaining: shieldSeconds,
        });
      },
    },
  };
};
