import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { StellarReactionType } from "#src/models/combat/StellarReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_4,
  CONSTELLATION_6,
  LINGER_SECONDS,
  RADIANCE_STELLAR_CONDUCT_STATUS_ID,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { countKitStatusStacks } from "#src/services/kit/effects/countKitStatusStacks";
import { endKitStance } from "#src/services/kit/effects/endKitStance";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { findStandingKitSummon } from "#src/services/kit/effects/findStandingKitSummon";
import { gainKitResource } from "#src/services/kit/effects/gainKitResource";
import { getBuffedAttack } from "#src/services/kit/effects/getBuffedAttack";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { spendKitResource } from "#src/services/kit/effects/spendKitResource";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

export const DANICA_CHARACTER_ID = 10_000_147;

export const STORM_ANCHOR_ID = "stormAnchor";
export const WILL_TO_CLEANSE_ID = "danica-will-to-cleanse";
export const ROYAL_GUARD_STATUS_ID = "danica-royal-guard";
// Maid: Cleaner's status, whose stacks are the Wills to Purge used in it
export const CLEANER_STATUS_ID = "danica-cleaner";
const BURST_STATUS_ID = "danica-burst";
const COORDINATED_ATTACK_COOLDOWN_ID = "danica-coordinated-attack-cooldown";
const TEAM_GAIN_COOLDOWN_ID = "danica-will-to-cleanse-cooldown";
const WILL_TO_PROTECT_COOLDOWN_ID = "danica-will-to-protect-cooldown";
const CONSTELLATION_1_COOLDOWN_ID = "danica-constellation-1-cooldown";
const ASCENSION_1_STATUS_ID = "danica-ascension-1";
const ASCENSION_4_SOURCE = "danica-ascension-4";
const BURST_ATTACK_SOURCE = "danica-burst-attack";
// The game's skill text gives the coordinated attack once every 1.5 seconds
const COORDINATED_ATTACK_COOLDOWN_SECONDS = 1.5;
// Will to Cleanse, as the game's skill text gives it: 50 for a teammate's hit once every 0.1 seconds, 25 for each of
// Danica's anchor attacks that hits, 100 at most, and the anchor destroyed by the fifth Will to Purge
export const WILL_TO_CLEANSE_MAXIMUM = 100;
const WILL_TO_CLEANSE_PER_TEAM_HIT = 50;
const WILL_TO_CLEANSE_PER_ATTACK = 25;
const TEAM_GAIN_COOLDOWN_SECONDS = 0.1;
const WILL_TO_PURGE_MAXIMUM_USES = 5;
const SKIPPED_ATTACKS_MAXIMUM = 3;
// Her passives and constellations, as the game's text for each gives them
const ASCENSION_1_ELECTRO_REDUCTION = 0.15;
const ASCENSION_1_RADIANCE_ELECTRO_REDUCTION = 0.15;
const ASCENSION_1_RADIANCE_CRYO_REDUCTION = 0.3;
const ASCENSION_4_ATTACK_PERCENT = 0.2;
const ASCENSION_4_ATTACK_SPEED_BONUS = 0.2;
const ASCENSION_4_MAXIMUM_STACKS = 3;
const JUBILEE_BASE_DAMAGE_BONUS_PER_ATTACK = 0.007 / 100;
const JUBILEE_MAXIMUM_BASE_DAMAGE_BONUS = 0.14;
const CONSTELLATION_1_COOLDOWN_SECONDS = 14;
const CONSTELLATION_1_ENERGY = 20;
const CONSTELLATION_1_CLEANER_MULTIPLIER = 2.2;
const CONSTELLATION_1_ROYAL_GUARD_MULTIPLIER = 2;
const CONSTELLATION_6_ELEVATION_BONUS = 0.15;
const CONSTELLATION_6_DAMAGE_BONUS_PER_ATTACK = 0.1 / 1000;
const CONSTELLATION_6_MAXIMUM_DAMAGE_BONUS = 0.4;
const CONSTELLATION_6_CRITICAL_RATE_PER_ATTACK = 0.025 / 500;
const CONSTELLATION_6_MAXIMUM_CRITICAL_RATE = 0.1;
const CONSTELLATION_6_CRITICAL_DAMAGE_PER_ATTACK = 0.25 / 500;
const CONSTELLATION_6_MAXIMUM_CRITICAL_DAMAGE = 1;

const findStormAnchor = (effects: readonly KitEffect[]): KitSummon | undefined => {
  const anchor = findStandingKitSummon(effects, STORM_ANCHOR_ID, DANICA_CHARACTER_ID);
  return anchor && anchor.secondsRemaining > 0 ? anchor : undefined;
};
const checkHasStatus = (effects: readonly KitEffect[], id: string): boolean =>
  checkIsKitStatusActive(effects, DANICA_CHARACTER_ID, id);
// Whether a Will to Purge is ready: her Will to Cleanse is full, outside the form that keeps her from the other
const checkIsWillToPurgeReady = (effects: readonly KitEffect[]): boolean =>
  countKitResource(effects, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID) >= WILL_TO_CLEANSE_MAXIMUM &&
  !checkHasStatus(effects, ROYAL_GUARD_STATUS_ID);
const toStellarHit = (hit: KitHit): KitHit => ({ ...hit, stellarReactionType: StellarReactionType.StellarConduct });
const checkHasNoStormAnchor = ({ kitEffectState }: KitContext): boolean => !findStormAnchor(kitEffectState.effects);
const gainConstellation1Energy = ({ kitEffectState, party }: KitContext, combatant: Combatant): void => {
  if (
    combatant.constellationCount >= CONSTELLATION_1 &&
    startKitCooldown(kitEffectState, DANICA_CHARACTER_ID, CONSTELLATION_1_COOLDOWN_ID, CONSTELLATION_1_COOLDOWN_SECONDS)
  )
    gainPartyMemberEnergy(party, combatant, CONSTELLATION_1_ENERGY);
};
// Danica's behaviour: Scouring Anchor sets the Storm Anchor down, which follows the body on the field. Off the field
// She answers the active member's Electro and Cryo hits with its coordinated attack, and on it she fights with it in a
// Stance with no charged attack or plunge. Will to Cleanse fills from both, and once full gives Will to Protect as she
// Comes on the field, or Will to Purge as her skill, each entering its Attendant Form, which keeps her from the other
// While the anchor stands. Ascensions 1 and 4, her Stellar Jubilee, and Constellations 1, 4's shield and 6 are built.
// Not built: Constellation 4's energy, as no event names a hit's Stellar-Conduct DMG, and Constellation 2, whose
// Raise a Chorus stacks are spent by the same hits
export const createDanicaKitBehaviour = ({
  kit,
  readAction,
  readArea,
  readHit,
  readParameter,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const stormAnchorSeconds = readParameter("stormAnchorSeconds");
  const stormAnchorArea = readArea("stormAnchor");
  const shieldAttackShare = readParameter("shieldAttackShare");
  const shieldFlatHealth = readParameter("shieldFlatHealth");
  const willToProtectCooldownSeconds = readParameter("willToProtectCooldownSeconds");
  const willToPurgeBonus = readParameter("willToPurgeBonus");
  const attackBonusShare = readParameter("attackBonusShare");
  const attackBonusMaximum = readParameter("attackBonusMaximum");
  const burstBuffSeconds = readParameter("burstBuffSeconds");
  const coordinatedAttack = readHit("coordinatedAttack");
  const willToProtect = toStellarHit(readHit("willToProtect"));
  const willToPurge = toStellarHit(readHit("willToPurge"));
  // The burst's first and fifth attacks deal their Stellar-Conduct part only under Radiance: Stellar-Conduct
  const burstStellarHits = [readHit("burstFirstStellar"), readHit("burstFinalStellar")].map((hit) => ({
    ...toStellarHit(hit),
    landsWhen: ({ kitEffectState: { effects } }: KitContext) =>
      checkHasStatus(effects, RADIANCE_STELLAR_CONDUCT_STATUS_ID),
  }));

  const castShield = (context: KitContext, combatant: Combatant, secondsRemaining: number): void => {
    castKitShield(context, DANICA_CHARACTER_ID, {
      element: Element.Electro,
      health: shieldAttackShare * getBuffedAttack(combatant, context) + shieldFlatHealth,
      secondsRemaining,
    });
  };
  // The stance she fights in while the anchor stands and she is on the field, for the seconds the anchor has left. Its
  // Skill is Will to Purge once that is ready, and each one used starts her string an attack later
  const takeUpStormAnchor = (kitEffectState: KitEffectState, combatant: Combatant): void => {
    const { effects } = kitEffectState;
    const anchor = findStormAnchor(effects);
    if (!anchor) return;
    const skippedAttacks = Math.min(
      countKitStatusStacks(effects, DANICA_CHARACTER_ID, CLEANER_STATUS_ID),
      SKIPPED_ATTACKS_MAXIMUM,
    );
    enterKitStance(
      kitEffectState,
      combatant,
      {
        ...stormAnchorStance,
        elementalSkill: checkIsWillToPurgeReady(effects) ? willToPurgeAction : kit.elementalSkill,
        normalAttacks: stormAnchorStance.normalAttacks.slice(skippedAttacks),
      },
      anchor.secondsRemaining,
      { isEndedOnSwap: true },
    );
  };
  const gainWillToCleanse = (context: KitContext, amount: number): void => {
    const { activeCombatant, kitEffectState } = context;
    const wasReady = checkIsWillToPurgeReady(kitEffectState.effects);
    gainKitResource(kitEffectState, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID, amount, WILL_TO_CLEANSE_MAXIMUM);
    if (
      !wasReady &&
      activeCombatant.characterId === DANICA_CHARACTER_ID &&
      checkIsWillToPurgeReady(kitEffectState.effects)
    )
      takeUpStormAnchor(kitEffectState, activeCombatant);
  };
  const castStormAnchor = (kitEffectState: KitEffectState, body: KitBody, combatant: Combatant): void => {
    castKitSummon(kitEffectState, body, combatant, [], {
      id: STORM_ANCHOR_ID,
      isFollowing: true,
      secondsRemaining: stormAnchorSeconds,
    });
  };
  // The burst's enhancement of the form she is in, once per burst, for what is left of both: the team's ATK in Maid:
  // Royal Guard, and a full Will to Cleanse in Maid: Cleaner
  const enhanceForm = (context: KitContext, combatant: Combatant): void => {
    const { kitEffectState, party } = context;
    const burstStatus = findKitStatus(kitEffectState.effects, DANICA_CHARACTER_ID, BURST_STATUS_ID);
    if (!burstStatus || burstStatus.secondsRemaining <= 0 || burstStatus.stacks === 0) return;
    const royalGuard = findKitStatus(kitEffectState.effects, DANICA_CHARACTER_ID, ROYAL_GUARD_STATUS_ID);
    if (royalGuard && royalGuard.secondsRemaining > 0) {
      const multiplier = combatant.constellationCount >= CONSTELLATION_1 ? CONSTELLATION_1_ROYAL_GUARD_MULTIPLIER : 1;
      burstStatus.stacks = 0;
      buffKitTeam(kitEffectState, party, {
        amount: Math.min(attackBonusShare * getBuffedAttack(combatant, context), attackBonusMaximum) * multiplier,
        attribute: Attribute.Attack,
        secondsRemaining: Math.min(burstStatus.secondsRemaining, royalGuard.secondsRemaining),
        source: BURST_ATTACK_SOURCE,
      });
    } else if (checkHasStatus(kitEffectState.effects, CLEANER_STATUS_ID)) {
      burstStatus.stacks = 0;
      gainWillToCleanse(context, WILL_TO_CLEANSE_MAXIMUM);
    }
  };
  const useWillToProtect = (context: KitContext, combatant: Combatant): void => {
    const { body, kitEffectState } = context;
    spendKitResource(kitEffectState, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID);
    const anchor = findStormAnchor(kitEffectState.effects);
    removeKitEffects(kitEffectState, (effect) => effect === anchor);
    castStormAnchor(kitEffectState, body, combatant);
    addKitStatus(kitEffectState, DANICA_CHARACTER_ID, {
      id: ROYAL_GUARD_STATUS_ID,
      secondsRemaining: stormAnchorSeconds,
    });
    castShield(context, combatant, stormAnchorSeconds);
    castKitSummon(kitEffectState, body, combatant, [willToProtect], { attackTag: AttackTag.ElementalSkill });
    gainConstellation1Energy(context, combatant);
    if (combatant.ascension >= ASCENSION_4)
      buffKitMember(kitEffectState, DANICA_CHARACTER_ID, {
        amount: ASCENSION_4_ATTACK_PERCENT,
        attribute: Attribute.AttackPercent,
        secondsRemaining: stormAnchorSeconds,
        source: ASCENSION_4_SOURCE,
      });
    enhanceForm(context, combatant);
  };
  // Will to Purge's hit as its press prices it: the burst's enhancement raises its multiplier, and Constellation 6 its
  // CRIT by her ATK
  const createWillToPurgeHit = (context: KitContext, combatant: Combatant): KitHit => {
    const isEnhanced = checkHasStatus(context.kitEffectState.effects, BURST_STATUS_ID);
    const bonusMultiplier = combatant.constellationCount >= CONSTELLATION_1 ? CONSTELLATION_1_CLEANER_MULTIPLIER : 1;
    const hit = isEnhanced
      ? { ...willToPurge, talentMultiplier: willToPurge.talentMultiplier * (1 + willToPurgeBonus * bonusMultiplier) }
      : willToPurge;
    if (combatant.constellationCount < CONSTELLATION_6) return hit;
    const attack = getBuffedAttack(combatant, context);
    return {
      ...hit,
      criticalDamageBonus: Math.min(
        attack * CONSTELLATION_6_CRITICAL_DAMAGE_PER_ATTACK,
        CONSTELLATION_6_MAXIMUM_CRITICAL_DAMAGE,
      ),
      criticalRateBonus: Math.min(
        attack * CONSTELLATION_6_CRITICAL_RATE_PER_ATTACK,
        CONSTELLATION_6_MAXIMUM_CRITICAL_RATE,
      ),
    };
  };
  const useWillToPurge = (context: KitContext): void => {
    const { activeCombatant: combatant, body, kitEffectState } = context;
    const anchor = findStormAnchor(kitEffectState.effects);
    if (!anchor) return;
    const uses = countKitStatusStacks(kitEffectState.effects, DANICA_CHARACTER_ID, CLEANER_STATUS_ID) + 1;
    spendKitResource(kitEffectState, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID);
    addKitStatus(kitEffectState, DANICA_CHARACTER_ID, {
      id: CLEANER_STATUS_ID,
      secondsRemaining: anchor.secondsRemaining,
      stacks: uses,
    });
    if (uses === 1) {
      if (combatant.constellationCount >= CONSTELLATION_4) castShield(context, combatant, anchor.secondsRemaining);
      enhanceForm(context, combatant);
    }
    castKitSummon(kitEffectState, body, combatant, [createWillToPurgeHit(context, combatant)], {
      attackTag: AttackTag.ElementalSkill,
    });
    gainConstellation1Energy(context, combatant);
    if (uses < WILL_TO_PURGE_MAXIMUM_USES) {
      takeUpStormAnchor(kitEffectState, combatant);
      return;
    }
    anchor.secondsRemaining = 0;
    endKitStatus(kitEffectState, DANICA_CHARACTER_ID, CLEANER_STATUS_ID);
    endKitStance(kitEffectState.effects, DANICA_CHARACTER_ID);
  };
  const willToPurgeAction = readAction("willToPurge", { onStart: useWillToPurge });
  // Each anchor attack that hits gives Will to Cleanse once, on its first hit's first enemy, and Ascension 4 adds to it
  // For each Will to Purge used. Maid: Royal Guard takes none from her own attacks
  const gainFromAttack: NonNullable<KitHit["onStrike"]> = (context, { combatant, isFirstEnemyStruck }) => {
    const { effects } = context.kitEffectState;
    if (!isFirstEnemyStruck || checkHasStatus(effects, ROYAL_GUARD_STATUS_ID)) return;
    const stacks =
      combatant.ascension >= ASCENSION_4
        ? Math.min(countKitStatusStacks(effects, DANICA_CHARACTER_ID, CLEANER_STATUS_ID), ASCENSION_4_MAXIMUM_STACKS)
        : 0;
    gainWillToCleanse(context, WILL_TO_CLEANSE_PER_ATTACK * (1 + stacks));
  };
  const stormAnchorStance = readStance("stormAnchor", {
    normalAttacks: kit.normalAttacks.map(() => ({ hits: [{ onStrike: gainFromAttack }] })),
  });

  return {
    burst: {
      onStart: (context) => {
        const { activeCombatant: combatant, body, kitEffectState } = context;
        castKitSummon(kitEffectState, body, combatant, burstStellarHits, { attackTag: AttackTag.ElementalBurst });
        if (!checkHasStatus(kitEffectState.effects, RADIANCE_STELLAR_CONDUCT_STATUS_ID)) return;
        // One stack is the enhancement the form she is in, or the next she enters, takes once
        addKitStatus(kitEffectState, DANICA_CHARACTER_ID, {
          id: BURST_STATUS_ID,
          secondsRemaining: burstBuffSeconds,
          stacks: 1,
        });
        enhanceForm(context, combatant);
      },
    },
    chargedAttack: { canStart: checkHasNoStormAnchor },
    checkIsSkillCooldownWaived: ({ kitEffectState: { effects } }) =>
      findStormAnchor(effects) !== undefined && checkIsWillToPurgeReady(effects),
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState: { effects } }) =>
      activeCombatant.ascension >= ASCENSION_4
        ? ASCENSION_4_ATTACK_SPEED_BONUS *
          Math.min(countKitStatusStacks(effects, DANICA_CHARACTER_ID, CLEANER_STATUS_ID), ASCENSION_4_MAXIMUM_STACKS)
        : 0,
    getPartyReactionBonus: (danica, { combatant, reactionType }, context) => {
      const { effects } = context.kitEffectState;
      if (
        danica.constellationCount < CONSTELLATION_6 ||
        reactionType !== StellarReactionType.StellarConduct ||
        !findStormAnchor(effects)
      )
        return {};
      const isGuarded =
        combatant.characterId === context.activeCombatant.characterId && checkHasStatus(effects, ROYAL_GUARD_STATUS_ID);
      return {
        damageBonus: isGuarded
          ? Math.min(
              getBuffedAttack(danica, context) * CONSTELLATION_6_DAMAGE_BONUS_PER_ATTACK,
              CONSTELLATION_6_MAXIMUM_DAMAGE_BONUS,
            )
          : 0,
        elevationBonus: CONSTELLATION_6_ELEVATION_BONUS,
      };
    },
    // A Will to Purge leaves the skill's own cooldown as it is
    getSkillCooldownMultiplier: ({ kitEffectState: { effects } }) =>
      findStormAnchor(effects) && checkIsWillToPurgeReady(effects) ? 0 : 1,
    onKitEvent: (event, context, combatant) => {
      const { activeCombatant, body, kitEffectState } = context;
      const { effects } = kitEffectState;
      if (event.kind === KitEventKind.CharacterSwapped) {
        if (event.characterId !== DANICA_CHARACTER_ID || !findStormAnchor(effects)) return;
        if (
          countKitResource(effects, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID) >= WILL_TO_CLEANSE_MAXIMUM &&
          !checkHasStatus(effects, CLEANER_STATUS_ID) &&
          startKitCooldown(
            kitEffectState,
            DANICA_CHARACTER_ID,
            WILL_TO_PROTECT_COOLDOWN_ID,
            willToProtectCooldownSeconds,
          )
        )
          useWillToProtect(context, combatant);
        takeUpStormAnchor(kitEffectState, combatant);
        return;
      }
      if (
        event.kind !== KitEventKind.EnemyHit ||
        (event.element !== Element.Electro && event.element !== Element.Cryo) ||
        event.striker.characterId === DANICA_CHARACTER_ID ||
        event.striker.characterId !== activeCombatant.characterId ||
        !findStormAnchor(effects)
      )
        return;
      if (
        !checkHasStatus(effects, CLEANER_STATUS_ID) &&
        startKitCooldown(kitEffectState, DANICA_CHARACTER_ID, TEAM_GAIN_COOLDOWN_ID, TEAM_GAIN_COOLDOWN_SECONDS)
      )
        gainWillToCleanse(context, WILL_TO_CLEANSE_PER_TEAM_HIT);
      if (
        startKitCooldown(
          kitEffectState,
          DANICA_CHARACTER_ID,
          COORDINATED_ATTACK_COOLDOWN_ID,
          COORDINATED_ATTACK_COOLDOWN_SECONDS,
        )
      )
        castKitSummon(kitEffectState, { ...body, position: event.enemy.position }, combatant, [coordinatedAttack], {
          attackTag: AttackTag.ElementalSkill,
        });
    },
    onStep: ({ enemyMap, kitEffectState: { effects } }, combatant) => {
      if (combatant.ascension < ASCENSION_1) return;
      const anchor = findStormAnchor(effects);
      if (!anchor) return;
      const isRadiant = checkHasStatus(effects, RADIANCE_STELLAR_CONDUCT_STATUS_ID);
      for (const enemy of enemyMap.values())
        if (enemy.health > 0 && checkIsInAttackArea(stormAnchorArea, anchor.body, enemy))
          addEnemyStatus(enemy, {
            damageTakenBonus: 0,
            id: ASCENSION_1_STATUS_ID,
            resistanceReduction: {
              [Element.Electro]:
                ASCENSION_1_ELECTRO_REDUCTION + (isRadiant ? ASCENSION_1_RADIANCE_ELECTRO_REDUCTION : 0),
              ...(isRadiant && { [Element.Cryo]: ASCENSION_1_RADIANCE_CRYO_REDUCTION }),
            },
            secondsRemaining: LINGER_SECONDS,
          });
    },
    plunges: { high: { canStart: checkHasNoStormAnchor }, low: { canStart: checkHasNoStormAnchor } },
    // Recast while the anchor stands, the skill lands its hit and leaves the anchor's seconds as they are. A new anchor
    // Starts with no Will to Cleanse, whatever the last one gathered
    skill: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        if (findStormAnchor(kitEffectState.effects)) return;
        spendKitResource(kitEffectState, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID);
        castStormAnchor(kitEffectState, body, combatant);
        takeUpStormAnchor(kitEffectState, combatant);
      },
    },
    stellarJubilee: {
      getBaseDamageBonus: ({ attributes: { attack } }) =>
        Math.min(attack * JUBILEE_BASE_DAMAGE_BONUS_PER_ATTACK, JUBILEE_MAXIMUM_BASE_DAMAGE_BONUS),
    },
  };
};
