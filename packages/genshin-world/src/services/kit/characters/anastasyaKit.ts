import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { StellarReactionType } from "#src/models/combat/StellarReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  ASCENSION_1,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  RADIANCE_STELLAR_CONDUCT_STATUS_ID,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { countKitStatusStacks } from "#src/services/kit/effects/countKitStatusStacks";
import { endKitStance } from "#src/services/kit/effects/endKitStance";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { findStandingKitSummon } from "#src/services/kit/effects/findStandingKitSummon";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getDeployedCombatants } from "#src/services/party/getDeployedCombatants";
import { takeOne } from "@esposter/shared";

export const ANASTASYA_CHARACTER_ID = 10_000_149;

export const PALESTAR_CROWN_ID = "palestarCrown";
export const NEW_WORLD_STATUS_ID = "anastasya-new-world";
// Her own seal under To the New World, and the other members' under The Evernight Yields to Dawn. Each one's end
// Readies an Unsealing skill
export const LOVE_SEAL_STATUS_ID = "anastasya-love-seal";
export const HONOR_SEAL_STATUS_ID = "anastasya-honor-seal";
export const TRIUMPH_STATUS_ID = "anastasya-triumph";
// Palestar Edict: Doom's stages still to use, by the status's stacks
export const DOOM_STATUS_ID = "anastasya-doom";
const RADIANCE_STELLAR_SWIRL_STATUS_ID = "anastasya-radiance-stellar-swirl";
const CONSTELLATION_2_LOVE_STATUS_ID = "anastasya-constellation-2-love";
const CONSTELLATION_6_LOVE_STATUS_ID = "anastasya-constellation-6-love";
const CONSTELLATION_6_HONOR_STATUS_ID = "anastasya-constellation-6-honor";
const CONSTELLATION_6_COOLDOWN_ID = "anastasya-constellation-6-cooldown";
const ACCOLADES_SOURCE = "anastasya-accolades";
const SHARED_ACCOLADES_SOURCE = "anastasya-accolades-shared";
// The skill's text gives the Palestar Crown's two hits every 2 seconds
const CROWN_INTERVAL_SECONDS = 2;
const DOOM_STAGE_COUNT = 3;
// Her passives and constellations, as the game's text for each gives them
const RADIANCE_STELLAR_SWIRL_SECONDS = 8;
const JUBILEE_BASE_DAMAGE_BONUS_PER_ATTACK = 0.007 / 100;
const JUBILEE_MAXIMUM_BASE_DAMAGE_BONUS = 0.14;
const ACCOLADES_CRITICAL_DAMAGE = 0.12;
const ACCOLADES_SECONDS = 20;
const ACCOLADES_AFTER_SEAL_SECONDS = 8;
const CONSTELLATION_1_ATTACK_PERCENT = 0.15;
const CONSTELLATION_1_ELEMENTAL_MASTERY = 60;
const CONSTELLATION_1_SHARED_MULTIPLIER = 3;
const CONSTELLATION_2_CRITICAL_DAMAGE = 0.5;
const CONSTELLATION_2_ELEVATION_BONUS = 0.05;
const CONSTELLATION_2_HONOR_MULTIPLIER = 1.3;
const CONSTELLATION_2_LOVE_SECONDS = 30;
const CONSTELLATION_4_ACCOLADES_MULTIPLIER = 1.3;
const CONSTELLATION_6_COOLDOWN_SECONDS = 15;
const CONSTELLATION_6_DOOM_MULTIPLIER = 2.5;
const CONSTELLATION_6_HONOR_ELEVATION_BONUS = 0.2;
const CONSTELLATION_6_LOVE_ELEVATION_BONUS = 0.1;
const CONSTELLATION_6_SECONDS = 30;
const CONSTELLATION_6_TRIUMPH_MULTIPLIER = 2;

const checkHasStatus = (effects: readonly KitEffect[], id: string): boolean =>
  checkIsKitStatusActive(effects, ANASTASYA_CHARACTER_ID, id);
// The Stellar Glimmer reaction her Radiance turns her hits to: Stellar-Conduct first, then Stellar Swirl, one at a time
const getRadiance = (effects: readonly KitEffect[]): StellarReactionType | undefined => {
  if (checkHasStatus(effects, RADIANCE_STELLAR_CONDUCT_STATUS_ID)) return StellarReactionType.StellarConduct;
  return checkHasStatus(effects, RADIANCE_STELLAR_SWIRL_STATUS_ID) ? StellarReactionType.StellarSwirl : undefined;
};
const checkHasNoRadiance = ({ kitEffectState: { effects } }: KitContext): boolean => getRadiance(effects) === undefined;
const scaleHit = (hit: KitHit, multiplier: number): KitHit => ({
  ...hit,
  talentMultiplier: hit.talentMultiplier * multiplier,
});
// One Stellar hit as the two it may land as, each only under its own reaction: a Stellar Swirl under that Radiance, and
// A Stellar-Conduct under its own, or with no Radiance either for a hit the text deals as one by default
const toStellarHits = (hit: KitHit, stellarSwirlMultiplier: number, isDefaultConduct: boolean): KitHit[] => [
  {
    ...hit,
    landsWhen: ({ kitEffectState: { effects } }) =>
      (getRadiance(effects) ?? (isDefaultConduct ? StellarReactionType.StellarConduct : undefined)) ===
      StellarReactionType.StellarConduct,
    stellarReactionType: StellarReactionType.StellarConduct,
  },
  {
    ...hit,
    landsWhen: ({ kitEffectState: { effects } }) => getRadiance(effects) === StellarReactionType.StellarSwirl,
    stellarReactionType: StellarReactionType.StellarSwirl,
    talentMultiplier: stellarSwirlMultiplier,
  },
];
// Accolades on a member, at a share of its bonuses: CRIT DMG, and from Constellation 1 ATK for a Cryo character or
// Elemental Mastery for any other
const giveAccolades = (
  kitEffectState: KitEffectState,
  { constellationCount }: Combatant,
  member: Combatant,
  { secondsRemaining, share, source }: { secondsRemaining: number; share: number; source: string },
): void => {
  const multiplier = share * (constellationCount >= CONSTELLATION_4 ? CONSTELLATION_4_ACCOLADES_MULTIPLIER : 1);
  buffKitMember(kitEffectState, member.characterId, {
    amount: ACCOLADES_CRITICAL_DAMAGE * multiplier,
    attribute: Attribute.CriticalDamage,
    secondsRemaining,
    source,
  });
  if (constellationCount < CONSTELLATION_1) return;
  const isCryo = member.element === Element.Cryo;
  buffKitMember(kitEffectState, member.characterId, {
    amount: (isCryo ? CONSTELLATION_1_ATTACK_PERCENT : CONSTELLATION_1_ELEMENTAL_MASTERY) * multiplier,
    attribute: isCryo ? Attribute.AttackPercent : Attribute.ElementalMastery,
    secondsRemaining,
    source,
  });
};
const checkHasAccolades = (effects: readonly KitEffect[]): boolean =>
  effects.some(
    (effect) => effect.kind === KitEffectKind.Buff && effect.source === ACCOLADES_SOURCE && effect.secondsRemaining > 0,
  );
const giveTeamAccolades = ({ characterIdCombatantMap, kitEffectState, party }: KitContext, anastasya: Combatant) => {
  if (anastasya.ascension < ASCENSION_1) return;
  for (const member of getDeployedCombatants(party, characterIdCombatantMap))
    giveAccolades(kitEffectState, anastasya, member, {
      secondsRemaining: ACCOLADES_SECONDS,
      share: 1,
      source: ACCOLADES_SOURCE,
    });
};
const castSkillHits = (
  { body, kitEffectState }: KitContext,
  combatant: Combatant,
  hits: KitHit[],
  multiplier = 1,
): void => {
  castKitSummon(
    kitEffectState,
    body,
    combatant,
    hits.map((hit) => scaleHit(hit, multiplier)),
    { attackTag: AttackTag.ElementalSkill },
  );
};
const getHonorMultiplier = ({ constellationCount }: Combatant): number =>
  constellationCount >= CONSTELLATION_2 ? CONSTELLATION_2_HONOR_MULTIPLIER : 1;
const startConstellation6 = (kitEffectState: KitEffectState, combatant: Combatant, id: string): void => {
  if (
    combatant.constellationCount >= CONSTELLATION_6 &&
    startKitCooldown(
      kitEffectState,
      ANASTASYA_CHARACTER_ID,
      CONSTELLATION_6_COOLDOWN_ID,
      CONSTELLATION_6_COOLDOWN_SECONDS,
    )
  )
    addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, { id, secondsRemaining: CONSTELLATION_6_SECONDS });
};
// Whether her skill is an Unsealing one now, which starts whatever her skill's cooldown is and adds none to it
const checkIsUnsealingReady = ({ kitEffectState: { effects } }: KitContext): boolean =>
  findKitStance(effects, ANASTASYA_CHARACTER_ID) !== undefined &&
  (checkHasStatus(effects, DOOM_STATUS_ID) || checkHasStatus(effects, CONSTELLATION_6_HONOR_STATUS_ID));
// Anastasya's behaviour: tapping Polestar's Divine Judgment sets the Palestar Crown over the body on the field, and
// Holding it takes the Blessing of Honor, a stance with the Blessed Spear. Her burst is the Blessing's: To the New
// World lengthens the crown and seals her as she leaves the field, and The Evernight Yields to Dawn lengthens the
// Stance and seals the others. Each seal's end readies its Unsealing skill, Triumph as she comes on the field and
// Doom's stages as her skill. Ascension 1, her Stellar Jubilee and Constellations 1, 2, 4 and 6 are built.
// Not built: a seal does not hold a swap, as the framework locks a swap off a character and not onto one, nor is it
// Shortened, as no source gives by how much. Ascension 4's Polestar Field and vortex levels are the reaction path's
export const createAnastasyaKitBehaviour = ({
  kit,
  readActions,
  readHit,
  readHits,
  readParameter,
  readParameters,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const crownSeconds = readParameter("crownSeconds");
  const blessingOfHonorSeconds = readParameter("blessingOfHonorSeconds");
  const newWorldSeconds = readParameter("newWorldSeconds");
  const evernightSeconds = readParameter("evernightSeconds");
  const stellarDamageBonus = readParameter("stellarDamageBonus");
  const spearStellarConduct = readParameters("spearStellarConduct");
  const spearStellarSwirl = readParameters("spearStellarSwirl");
  // One attack of the crown: a Cryo hit, a second that turns Stellar under her Radiance, and the one To the New World
  // Adds
  const crownAttack = [
    readHit("crownFirst"),
    { ...readHit("crownSecond"), landsWhen: checkHasNoRadiance },
    ...toStellarHits(readHit("crownStellar"), readParameter("crownStellarSwirl"), false),
    ...toStellarHits(readHit("crownAdditional"), readParameter("crownAdditionalSwirl"), true).map((hit): KitHit => ({
      ...hit,
      landsWhen: (context) =>
        checkHasStatus(context.kitEffectState.effects, NEW_WORLD_STATUS_ID) && hit.landsWhen?.(context) === true,
    })),
  ];
  const createCrownHits = (startSeconds: number, seconds: number): KitHit[] =>
    Array.from({ length: Math.floor(seconds / CROWN_INTERVAL_SECONDS) }, (_value, index) =>
      crownAttack.map((hit) => ({
        ...hit,
        hitmarkSeconds: startSeconds + CROWN_INTERVAL_SECONDS * index + hit.hitmarkSeconds,
      })),
    ).flat();
  const triumph = toStellarHits(readHit("triumph"), readParameter("triumphSwirl"), true);
  const evernight = toStellarHits(readHit("evernight"), readParameter("evernightSwirl"), true);
  const doomStellarSwirl = readParameters("doomStellarSwirl");
  const doomStages = readHits("doomStages").map((hit, index) => [
    ...(index === 0 ? readHits("doomSlashes") : []),
    ...toStellarHits(hit, takeOne(doomStellarSwirl, index), true),
  ]);
  // Doom's stages in turn, each spent as her skill
  const doomActions = readActions("doom", {
    onStart: (context) => {
      const { activeCombatant: combatant, kitEffectState } = context;
      const stagesLeft = countKitStatusStacks(kitEffectState.effects, ANASTASYA_CHARACTER_ID, DOOM_STATUS_ID);
      if (stagesLeft === 0) return;
      castSkillHits(
        context,
        combatant,
        takeOne(doomStages, DOOM_STAGE_COUNT - stagesLeft),
        getHonorMultiplier(combatant),
      );
      readyDoom(kitEffectState, combatant, stagesLeft - 1);
    },
  });
  // Constellation 6's Doom, the third stage's hit in place of the next tap
  const constellation6Doom: KitAction = {
    ...takeOne(doomActions, DOOM_STAGE_COUNT - 1),
    onStart: (context) => {
      const { activeCombatant: combatant, kitEffectState } = context;
      endKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, CONSTELLATION_6_HONOR_STATUS_ID);
      castSkillHits(
        context,
        combatant,
        takeOne(doomStages, DOOM_STAGE_COUNT - 1),
        CONSTELLATION_6_DOOM_MULTIPLIER * getHonorMultiplier(combatant),
      );
      takeUpSpear(kitEffectState, combatant);
    },
  };
  const blessingOfHonor = readStance("blessingOfHonor", {
    burst: {
      onStart: (context) => {
        const { activeCombatant: combatant, body, characterIdCombatantMap, kitEffectState, party } = context;
        castKitSummon(
          kitEffectState,
          body,
          combatant,
          evernight.map((hit) => scaleHit(hit, getHonorMultiplier(combatant))),
          { attackTag: AttackTag.ElementalBurst },
        );
        const stance = findKitStance(kitEffectState.effects, ANASTASYA_CHARACTER_ID);
        if (stance) stance.secondsRemaining += evernightSeconds;
        const sealedMembers = getDeployedCombatants(party, characterIdCombatantMap).filter(
          ({ characterId }) => characterId !== ANASTASYA_CHARACTER_ID,
        );
        if (sealedMembers.length === 0) return;
        addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
          id: HONOR_SEAL_STATUS_ID,
          secondsRemaining: evernightSeconds,
        });
        // The sealed members' Accolades are all hers, the one member not sealed
        if (checkHasAccolades(kitEffectState.effects))
          giveAccolades(kitEffectState, combatant, combatant, {
            secondsRemaining: evernightSeconds + ACCOLADES_AFTER_SEAL_SECONDS,
            share: sealedMembers.length,
            source: SHARED_ACCOLADES_SOURCE,
          });
      },
    },
  });
  // The spear's last hit of each attack turns Stellar under her Radiance
  const spearAttacks = blessingOfHonor.normalAttacks.map((action, index): KitAction => {
    const lastHit = takeOne(action.hits, action.hits.length - 1);
    return {
      ...action,
      hits: [
        ...action.hits.slice(0, -1),
        { ...lastHit, landsWhen: checkHasNoRadiance },
        ...toStellarHits(
          { ...lastHit, gauge: 0, talentMultiplier: takeOne(spearStellarConduct, index) },
          takeOne(spearStellarSwirl, index),
          false,
        ),
      ],
    };
  });
  // The Blessing of Honor's stance for the seconds given, or the ones it has left, her skill the next Unsealing one if
  // One is ready
  const takeUpSpear = (kitEffectState: KitEffectState, combatant: Combatant, seconds?: number): void => {
    const { effects } = kitEffectState;
    const secondsRemaining = seconds ?? findKitStance(effects, ANASTASYA_CHARACTER_ID)?.secondsRemaining ?? 0;
    if (secondsRemaining <= 0) return;
    const doomStagesLeft = countKitStatusStacks(effects, ANASTASYA_CHARACTER_ID, DOOM_STATUS_ID);
    const readyAction =
      doomStagesLeft > 0
        ? takeOne(doomActions, DOOM_STAGE_COUNT - doomStagesLeft)
        : checkHasStatus(effects, CONSTELLATION_6_HONOR_STATUS_ID)
          ? constellation6Doom
          : kit.elementalSkill;
    const multiplier = getHonorMultiplier(combatant);
    enterKitStance(
      kitEffectState,
      combatant,
      {
        ...blessingOfHonor,
        elementalSkill: readyAction,
        normalAttacks: spearAttacks.map((action) => ({
          ...action,
          hits: action.hits.map((hit) => scaleHit(hit, multiplier)),
        })),
      },
      secondsRemaining,
    );
  };
  const readyDoom = (kitEffectState: KitEffectState, combatant: Combatant, stages: number): void => {
    const stance = findKitStance(kitEffectState.effects, ANASTASYA_CHARACTER_ID);
    if (!stance) return;
    if (stages > 0)
      addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
        id: DOOM_STATUS_ID,
        secondsRemaining: stance.secondsRemaining,
        stacks: stages,
      });
    else endKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, DOOM_STATUS_ID);
    takeUpSpear(kitEffectState, combatant);
  };

  return {
    burst: {
      // To the New World holds the crown's timer for its seconds, so the crown lasts and strikes that much longer
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        addKitStatus(kitEffectState, combatant.characterId, {
          id: NEW_WORLD_STATUS_ID,
          secondsRemaining: newWorldSeconds,
        });
        const crown = findStandingKitSummon(kitEffectState.effects, PALESTAR_CROWN_ID, combatant.characterId);
        if (!crown) return;
        const attackCount = crown.hits.length / crownAttack.length;
        crown.hits = [...crown.hits, ...createCrownHits(CROWN_INTERVAL_SECONDS * (attackCount + 1), newWorldSeconds)];
        crown.secondsRemaining += newWorldSeconds;
      },
    },
    // The Blessing of Honor takes no charged attack
    chargedAttack: { canStart: ({ kitEffectState: { effects } }) => !findKitStance(effects, ANASTASYA_CHARACTER_ID) },
    checkIsSkillCooldownWaived: checkIsUnsealingReady,
    getPartyReactionBonus: (anastasya, { combatant, reactionType }, { kitEffectState: { effects } }) => {
      if (reactionType !== StellarReactionType.StellarConduct && reactionType !== StellarReactionType.StellarSwirl)
        return {};
      const isOwnHonor =
        combatant.characterId === ANASTASYA_CHARACTER_ID && checkHasStatus(effects, CONSTELLATION_6_HONOR_STATUS_ID);
      return {
        criticalDamageBonus: checkHasStatus(effects, CONSTELLATION_2_LOVE_STATUS_ID)
          ? CONSTELLATION_2_CRITICAL_DAMAGE
          : 0,
        damageBonus: checkHasStatus(effects, NEW_WORLD_STATUS_ID) ? stellarDamageBonus : 0,
        elevationBonus:
          (anastasya.constellationCount >= CONSTELLATION_2 ? CONSTELLATION_2_ELEVATION_BONUS : 0) +
          (checkHasStatus(effects, CONSTELLATION_6_LOVE_STATUS_ID) ? CONSTELLATION_6_LOVE_ELEVATION_BONUS : 0) +
          (isOwnHonor ? CONSTELLATION_6_HONOR_ELEVATION_BONUS : 0),
      };
    },
    getSkillCooldownMultiplier: (context) => (checkIsUnsealingReady(context) ? 0 : 1),
    onKitEvent: (event, context, combatant) => {
      const { characterIdCombatantMap, kitEffectState, party } = context;
      const { effects } = kitEffectState;
      if (event.kind === KitEventKind.ReactionTriggered) {
        if (event.reactions.some(({ reactionType }) => reactionType === ReactionType.StellarSwirl))
          addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
            id: RADIANCE_STELLAR_SWIRL_STATUS_ID,
            secondsRemaining: RADIANCE_STELLAR_SWIRL_SECONDS,
          });
        return;
      }
      if (event.kind === KitEventKind.EffectExpired) {
        const { effect } = event;
        if (effect.kind !== KitEffectKind.Status || effect.characterId !== ANASTASYA_CHARACTER_ID) return;
        if (effect.id === HONOR_SEAL_STATUS_ID) readyDoom(kitEffectState, combatant, DOOM_STAGE_COUNT);
        else if (effect.id === LOVE_SEAL_STATUS_ID) {
          const crown = findStandingKitSummon(effects, PALESTAR_CROWN_ID, ANASTASYA_CHARACTER_ID);
          if (crown)
            addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
              id: TRIUMPH_STATUS_ID,
              secondsRemaining: crown.secondsRemaining,
            });
        }
        return;
      }
      if (event.kind !== KitEventKind.CharacterSwapped) return;
      if (event.characterId === ANASTASYA_CHARACTER_ID) {
        // Dropped rather than ended, as a seal that ends readies Triumph
        removeKitEffects(
          kitEffectState,
          (effect) => effect.kind === KitEffectKind.Status && effect.id === LOVE_SEAL_STATUS_ID,
        );
        if (!checkHasStatus(kitEffectState.effects, TRIUMPH_STATUS_ID)) return;
        endKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, TRIUMPH_STATUS_ID);
        castSkillHits(context, combatant, triumph);
        return;
      }
      if (checkHasStatus(effects, CONSTELLATION_6_LOVE_STATUS_ID)) {
        endKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, CONSTELLATION_6_LOVE_STATUS_ID);
        castSkillHits(context, combatant, triumph, CONSTELLATION_6_TRIUMPH_MULTIPLIER);
      }
      const newWorld = effects.find(
        (effect) => effect.kind === KitEffectKind.Status && effect.id === NEW_WORLD_STATUS_ID,
      );
      if (event.previousCharacterId !== ANASTASYA_CHARACTER_ID || !newWorld || newWorld.secondsRemaining <= 0) return;
      addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
        id: LOVE_SEAL_STATUS_ID,
        secondsRemaining: newWorld.secondsRemaining,
      });
      if (!checkHasAccolades(kitEffectState.effects)) return;
      const others = getDeployedCombatants(party, characterIdCombatantMap).filter(
        ({ characterId }) => characterId !== ANASTASYA_CHARACTER_ID,
      );
      for (const member of others)
        giveAccolades(kitEffectState, combatant, member, {
          secondsRemaining: newWorld.secondsRemaining + ACCOLADES_AFTER_SEAL_SECONDS,
          share:
            (combatant.constellationCount >= CONSTELLATION_1 ? CONSTELLATION_1_SHARED_MULTIPLIER : 1) / others.length,
          source: SHARED_ACCOLADES_SOURCE,
        });
    },
    skill: {
      onStart: (context) => {
        const { activeCombatant: combatant, body, kitEffectState } = context;
        // A tap takes the Blessing of Love in place of the Blessing of Honor
        endKitStance(kitEffectState.effects, ANASTASYA_CHARACTER_ID);
        removeKitEffects(
          kitEffectState,
          (effect) => effect.kind === KitEffectKind.Summon && effect.id === PALESTAR_CROWN_ID,
        );
        castKitSummon(kitEffectState, body, combatant, createCrownHits(CROWN_INTERVAL_SECONDS, crownSeconds), {
          attackTag: AttackTag.ElementalSkill,
          id: PALESTAR_CROWN_ID,
          isFollowing: true,
          secondsRemaining: crownSeconds + CROWN_INTERVAL_SECONDS,
        });
        giveTeamAccolades(context, combatant);
        if (combatant.constellationCount >= CONSTELLATION_2)
          addKitStatus(kitEffectState, ANASTASYA_CHARACTER_ID, {
            id: CONSTELLATION_2_LOVE_STATUS_ID,
            secondsRemaining: CONSTELLATION_2_LOVE_SECONDS,
          });
        startConstellation6(kitEffectState, combatant, CONSTELLATION_6_LOVE_STATUS_ID);
      },
    },
    skillHolds: [
      {
        canStart: (context) => !checkIsUnsealingReady(context),
        onStart: (context) => {
          const { activeCombatant: combatant, kitEffectState } = context;
          giveTeamAccolades(context, combatant);
          startConstellation6(kitEffectState, combatant, CONSTELLATION_6_HONOR_STATUS_ID);
          takeUpSpear(kitEffectState, combatant, blessingOfHonorSeconds);
        },
      },
    ],
    stellarJubilee: {
      getBaseDamageBonus: ({ attributes: { attack } }) =>
        Math.min(attack * JUBILEE_BASE_DAMAGE_BONUS_PER_ATTACK, JUBILEE_MAXIMUM_BASE_DAMAGE_BONUS),
    },
  };
};
