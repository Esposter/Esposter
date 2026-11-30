import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { AuraType } from "#src/models/combat/AuraType";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { EnergyDropKind } from "#src/models/shared/EnergyDropKind";
import { CONSTELLATION_2, GLACIAL_HEART_HOLD_ID, GLACIAL_WALTZ_ID } from "#src/services/kit/characters/kaeya/constants";
import { extendGlacialWaltz } from "#src/services/kit/characters/kaeya/extendGlacialWaltz";
import { spendGlacialHeartParticle } from "#src/services/kit/characters/kaeya/spendGlacialHeartParticle";
import { startGlacialHeartParticles } from "#src/services/kit/characters/kaeya/startGlacialHeartParticles";
import { collectKitEnergyDrops } from "#src/services/kit/collectKitEnergyDrops";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitHold } from "#src/services/kit/effects/checkIsKitHold";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// Measured: gcsim v2.47.2 (MIT) kaeya/skill.go, A1: each enemy Frostgnaw hits heals Kaeya by 15% of his ATK
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kaeya/skill.go
const COLD_BLOODED_STRIKE_ASCENSION = 1;
const COLD_BLOODED_STRIKE_ATTACK_SHARE = 0.15;

// Measured: gcsim v2.47.2 (MIT) kaeya/cons.go. Constellation 1: his normal and charged attacks crit 15% more often
// Against an enemy under Cryo or Frozen. Constellation 2: each enemy defeated during Glacial Waltz extends it by 2.5
// Seconds, up to 15 seconds in all. Constellation 4: a drain that takes him under 20% HP shields him for 30% of his Max
// HP as Cryo, for 20 seconds, once every 60 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kaeya/cons.go
const CONSTELLATION_1 = 1;
const CONSTELLATION_1_CRITICAL_RATE_BONUS = 0.15;
const CONSTELLATION_4 = 4;
const CONSTELLATION_4_COOLDOWN_ID = "kaeya-constellation-4-cooldown";
const CONSTELLATION_4_COOLDOWN_SECONDS = 60;
const CONSTELLATION_4_HEALTH_SHARE = 0.2;
const CONSTELLATION_4_SHIELD_HEALTH_SHARE = 0.3;
const CONSTELLATION_4_SHIELD_SECONDS = 20;
// Constellation 6's Energy on the cast, as gcsim v2.47.2 (MIT) kaeya/burst.go gives it: 15 Energy 52 frames after the
// Burst
const CONSTELLATION_6 = 6;
const CONSTELLATION_6_ENERGY = 15;
const CONSTELLATION_6_ENERGY_FRAMES = 52;
const ASCENSION_4 = 4;

export const KAEYA_CHARACTER_ID = 10_000_015;

// Kaeya's behaviour: Frostgnaw's hit heals him from Ascension 1, and Glacial Waltz's icicles are a summon's hits,
// Landing from where he cast it and priced by him. Frostgnaw's damage against Water and Glacial Waltz's Activation
// Knockback are not built. Ascension 4 and Constellations 1, 2 and 4 are built, with Constellation 6's Energy on the
// Cast Constellation 6's fourth icicle needs its timing, which the record's icicle hits do not give, so it is not built
export const createKaeyaKitBehaviour = ({ kit, readHits, readSeconds }: KitRecordReader): KitBehaviour => {
  const icicles = readHits("icicle");
  const glacialHeartSeconds = kit.elementalSkill.seconds;
  const glacialWaltzSeconds = readSeconds("glacialWaltz");
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        // Constellation 6 regenerates 15 Energy 52 frames after the cast, as gcsim's burst.go gives it
        if (combatant.constellationCount >= CONSTELLATION_6)
          scheduleKitTask(
            kitEffectState,
            combatant.characterId,
            toKitSeconds(CONSTELLATION_6_ENERGY_FRAMES),
            (tick) => {
              gainPartyMemberEnergy(tick.party, combatant, CONSTELLATION_6_ENERGY);
            },
          );
        // A recast replaces the Glacial Waltz standing, as gcsim's one burst does, so its icicles stop with it
        removeKitEffects(
          kitEffectState,
          (effect) =>
            effect.kind === "summon" &&
            effect.id === GLACIAL_WALTZ_ID &&
            effect.combatant.characterId === combatant.characterId,
        );
        castKitSummon(kitEffectState, body, combatant, icicles, {
          attackTag: AttackTag.ElementalBurst,
          id: GLACIAL_WALTZ_ID,
          secondsRemaining: glacialWaltzSeconds,
        });
      },
    },
    // Constellation 1: his normal and charged attacks crit more often against Cryo-affected enemies
    getStrikeCriticalRateBonus: ({ attackTag, combatant }, enemy) =>
      combatant.constellationCount >= CONSTELLATION_1 &&
      (attackTag === AttackTag.NormalAttack || attackTag === AttackTag.ChargedAttack) &&
      (enemy.elementalState.auras.has(AuraType.Cryo) || enemy.elementalState.auras.has(AuraType.Freeze))
        ? CONSTELLATION_1_CRITICAL_RATE_BONUS
        : 0,
    // Constellation 2: each enemy defeated during Glacial Waltz extends it
    // Constellation 4: a drain that takes him under 20% HP shields him, once every 60 seconds
    onKitEvent: (event, context, combatant) => {
      const { characterIdCombatantMap, kitEffectState, party } = context;
      // Ascension 4: a freeze Frostgnaw makes drops a Cryo particle while its use still has one of its two to spend
      if (event.kind === KitEventKind.ReactionTriggered) {
        if (
          event.striker.characterId === combatant.characterId &&
          event.attackTag === AttackTag.ElementalSkill &&
          combatant.ascension >= ASCENSION_4 &&
          event.reactions.some(({ reactionType }) => reactionType === ReactionType.Frozen) &&
          kitEffectState.effects.some((effect) => checkIsKitHold(effect, combatant.characterId, GLACIAL_HEART_HOLD_ID))
        ) {
          spendGlacialHeartParticle(kitEffectState, combatant.characterId);
          collectKitEnergyDrops(
            [{ count: 1, element: Element.Cryo, energyDropKind: EnergyDropKind.Particle }],
            undefined,
            context,
          );
        }
        return;
      }
      if (event.kind === KitEventKind.EnemyDefeated) {
        if (combatant.constellationCount >= CONSTELLATION_2) extendGlacialWaltz(kitEffectState, combatant.characterId);
        return;
      }
      if (
        event.kind !== KitEventKind.HealthChanged ||
        event.characterId !== combatant.characterId ||
        event.healthShare >= 0 ||
        combatant.constellationCount < CONSTELLATION_4 ||
        getPartyMember(party, combatant.characterId).healthShare >= CONSTELLATION_4_HEALTH_SHARE ||
        !startKitCooldown(
          kitEffectState,
          combatant.characterId,
          CONSTELLATION_4_COOLDOWN_ID,
          CONSTELLATION_4_COOLDOWN_SECONDS,
        )
      )
        return;
      const maxHealth = getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap);
      castKitShield(context, combatant.characterId, {
        element: Element.Cryo,
        health: CONSTELLATION_4_SHIELD_HEALTH_SHARE * maxHealth,
        secondsRemaining: CONSTELLATION_4_SHIELD_SECONDS,
      });
    },
    skill: {
      hits: [
        {
          healAttackShare: (combatant) =>
            combatant.ascension >= COLD_BLOODED_STRIKE_ASCENSION ? COLD_BLOODED_STRIKE_ATTACK_SHARE : 0,
        },
      ],
      onStart: ({ activeCombatant, kitEffectState }) => {
        if (activeCombatant.ascension >= ASCENSION_4)
          startGlacialHeartParticles(kitEffectState, activeCombatant.characterId, glacialHeartSeconds);
      },
    },
  };
};
