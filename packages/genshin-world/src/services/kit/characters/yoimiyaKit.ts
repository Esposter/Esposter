import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import { addAscension1PyroDamageBonus } from "#src/services/kit/characters/yoimiya/addAscension1PyroDamageBonus";
import {
  ASCENSION_1,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
} from "#src/services/kit/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitSkillCooldown } from "#src/services/kit/effects/changeKitSkillCooldown";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Ryuukin Saxifrage's first enemy struck carries Aurous Blaze, as gcsim v2.47.2 (MIT) yoimiya/burst.go marks it, while
// The burst is pending, and the explosion's internal cooldown is a status of its own on the enemy
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yoimiya/burst.go
const AUROUS_BLAZE_PENDING_STATUS_ID = "yoimiya-aurous-blaze-pending";
const AUROUS_BLAZE_STATUS_ID = "yoimiya-aurous-blaze";
const AUROUS_BLAZE_COOLDOWN_STATUS_ID = "yoimiya-aurous-blaze-cooldown";

export const YOIMIYA_CHARACTER_ID = 10_000_049;

const CONSTELLATION_1_ATTACK_BONUS = 0.2;
const CONSTELLATION_1_ATTACK_SECONDS = 20;
const CONSTELLATION_1_AUROUS_BLAZE_SECONDS = 4;
const CONSTELLATION_1_SOURCE = "yoimiya-constellation-1";
const CONSTELLATION_2_PYRO_DAMAGE_BONUS = 0.25;
const CONSTELLATION_2_SECONDS = 6;
const CONSTELLATION_2_SOURCE = "yoimiya-constellation-2";
// Each Aurous Blaze explosion cuts Niwabi Fire-Dance's cooldown by 72 frames, as gcsim (MIT) yoimiya/burst.go does
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yoimiya/burst.go
const CONSTELLATION_4_SKILL_COOLDOWN_CUT_SECONDS = 1.2;
const CONSTELLATION_6_EXTRA_ARROW_CHANCE = 0.5;
const CONSTELLATION_6_EXTRA_ARROW_MULTIPLIER = 0.6;
// Yoimiya's behaviour: Niwabi Fire-Dance's stance of Blazing Arrows for the table's seconds, ending as she leaves the
// Field, and Ryuukin Saxifrage marking the first enemy its hit strikes with Aurous Blaze, whose explosion another
// Member's hits set off, and Constellation 1 extends it and raises her ATK on a defeat. Constellation 2 raises her
// Pyro DMG on a CRIT, and Constellation 4 cuts Niwabi Fire-Dance's cooldown on each explosion. Ascension 1's Pyro DMG
// Bonus count is built, and Constellation 6's extra Blazing Arrow during Niwabi Fire-Dance is too. Her Ascension 4
// Passive is not built yet
export const createYoimiyaKitBehaviour = ({
  kit,
  readHit,
  readParameter,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const [burstHit] = kit.elementalBurst.hits;
  const aurousBlazeExplosion = readHit("aurousBlazeExplosion");
  const niwabiFireDanceSeconds = readParameter("niwabiFireDanceSeconds");
  const aurousBlazeSeconds = readParameter("aurousBlazeSeconds");
  const aurousBlazeExplosionCooldownSeconds = readParameter("aurousBlazeExplosionCooldownSeconds");
  // The Blazing Arrows stay Normal Attack DMG, gcsim's AttackTagNormal in yoimiya/attack.go's Attack
  const niwabiFireDance = readStance("niwabiFireDance");
  return {
    // The burst readies Aurous Blaze for the first enemy its hit strikes
    burst: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        addKitStatus(kitEffectState, combatant.characterId, {
          id: AUROUS_BLAZE_PENDING_STATUS_ID,
          secondsRemaining: kit.elementalBurst.seconds,
        });
      },
    },
    // Constellation 6: during Niwabi Fire-Dance each Blazing Arrow that lands has a 50% chance of an extra one, of 60%
    // Of its DMG, which stays Normal Attack DMG as the arrow's own kind of attack is
    getNormalAttackExtraHit: ({ activeCombatant, kitEffectState, random }, hit) =>
      activeCombatant.constellationCount >= CONSTELLATION_6 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId) !== undefined &&
      random() < CONSTELLATION_6_EXTRA_ARROW_CHANCE
        ? { ...hit, talentMultiplier: hit.talentMultiplier * CONSTELLATION_6_EXTRA_ARROW_MULTIPLIER }
        : undefined,
    // The burst's hit marks the first enemy it strikes with Aurous Blaze, and a hit another member deals a marked enemy
    // As a kind of attack off its cooldown sets off the explosion on it
    onKitEvent: (event, { activeCombatant, kitEffectState, party }, combatant) => {
      const { characterId } = combatant;
      if (event.kind !== KitEventKind.DamageTaken) return;
      const { attackTag, enemy, hit, isCritical, isDefeated, striker } = event;
      // Agate Ryuukin, from Constellation 1: a marked enemy defeated within Aurous Blaze raises Yoimiya's ATK by 20%
      if (
        isDefeated &&
        combatant.constellationCount >= CONSTELLATION_1 &&
        enemy.statuses.some(({ id }) => id === AUROUS_BLAZE_STATUS_ID)
      )
        buffKitMember(kitEffectState, characterId, {
          amount: CONSTELLATION_1_ATTACK_BONUS,
          attribute: Attribute.AttackPercent,
          secondsRemaining: CONSTELLATION_1_ATTACK_SECONDS,
          source: CONSTELLATION_1_SOURCE,
        });
      // A Procession of Bonfires, from Constellation 2: her Pyro CRIT gives her 25% Pyro DMG Bonus for 6 seconds
      if (
        isCritical &&
        combatant.constellationCount >= CONSTELLATION_2 &&
        striker.characterId === characterId &&
        (hit.element ?? Element.Pyro) === Element.Pyro
      )
        buffKitMember(kitEffectState, characterId, {
          amount: CONSTELLATION_2_PYRO_DAMAGE_BONUS,
          attribute: Attribute.PyroDamageBonus,
          secondsRemaining: CONSTELLATION_2_SECONDS,
          source: CONSTELLATION_2_SOURCE,
        });
      if (striker.characterId === characterId) {
        if (
          // Measured: gcsim v2.47.2 (MIT) yoimiya/asc.go, Ascension 1: each Blazing Arrow that strikes an enemy while
          // Niwabi Fire-Dance stands and Yoimiya is on the field raises a count to 10, giving 2% Pyro DMG Bonus per
          // Count for 3 seconds, the count starting again once that lapses. Gcsim's Ascension 4 ATK share is defined
          // There and called at the burst's hitmark, and the record builds no share, so it is not built
          // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yoimiya/asc.go
          combatant.ascension >= ASCENSION_1 &&
          attackTag === AttackTag.NormalAttack &&
          activeCombatant.characterId === characterId &&
          findKitStance(kitEffectState.effects, characterId) !== undefined
        )
          addAscension1PyroDamageBonus(kitEffectState, characterId);
        if (hit !== burstHit || !checkHasKitStatus(kitEffectState.effects, characterId, AUROUS_BLAZE_PENDING_STATUS_ID))
          return;
        removeKitEffects(
          kitEffectState,
          (effect) =>
            effect.kind === KitEffectKind.Status &&
            effect.characterId === characterId &&
            effect.id === AUROUS_BLAZE_PENDING_STATUS_ID,
        );
        addEnemyStatus(enemy, {
          damageTakenBonus: 0,
          id: AUROUS_BLAZE_STATUS_ID,
          secondsRemaining:
            aurousBlazeSeconds +
            (combatant.constellationCount >= CONSTELLATION_1 ? CONSTELLATION_1_AUROUS_BLAZE_SECONDS : 0),
        });
        return;
      }
      const statusIds = new Set(enemy.statuses.map(({ id }) => id));
      if (
        attackTag === undefined ||
        !statusIds.has(AUROUS_BLAZE_STATUS_ID) ||
        statusIds.has(AUROUS_BLAZE_COOLDOWN_STATUS_ID)
      )
        return;
      addEnemyStatus(enemy, {
        damageTakenBonus: 0,
        id: AUROUS_BLAZE_COOLDOWN_STATUS_ID,
        secondsRemaining: aurousBlazeExplosionCooldownSeconds,
      });
      castKitSummon(kitEffectState, createKitBody(enemy.position), combatant, [aurousBlazeExplosion], {
        attackTag: AttackTag.ElementalBurst,
      });
      if (combatant.constellationCount >= CONSTELLATION_4)
        changeKitSkillCooldown(party, characterId, -CONSTELLATION_4_SKILL_COOLDOWN_CUT_SECONDS);
    },
    // Niwabi Fire-Dance is a stance for the table's seconds whose normal attacks are the Blazing Arrows
    skill: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        enterKitStance(kitEffectState, combatant, niwabiFireDance, niwabiFireDanceSeconds, { isEndedOnSwap: true });
      },
    },
  };
};
