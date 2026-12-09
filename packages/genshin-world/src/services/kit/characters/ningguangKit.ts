import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ElementResistanceAttributes } from "#src/services/combat/damage/ElementResistanceAttributeMap";
import { castShockEffect } from "#src/services/kit/characters/ningguang/castShockEffect";
import { castStarJade } from "#src/services/kit/characters/ningguang/castStarJade";
import { checkIsShockEffect } from "#src/services/kit/characters/ningguang/checkIsShockEffect";
import { checkIsStarJade } from "#src/services/kit/characters/ningguang/checkIsStarJade";
import {
  BACKUP_PLAN_ASCENSION,
  EXQUISITE_CONSTELLATION,
  EXQUISITE_ELEMENTAL_RES_SHARE,
  EXQUISITE_SOURCE,
  GRANDEUR_CONSTELLATION,
  GRANDEUR_STAR_JADE_COUNT,
  JADE_SCREEN_OFFSET,
  PIERCING_FRAGMENTS_CONSTELLATION,
  SHOCK_EFFECT_CONSTELLATION,
  STAR_JADE_MAX_COUNT,
  STRIKE_GEM_COUNT,
} from "#src/services/kit/characters/ningguang/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { takeOne } from "@esposter/shared";

export const NINGGUANG_CHARACTER_ID = 10_000_027;
// Ningguang's behaviour: each strike's two gems land from a summon cast where she stands, widened by Piercing Fragments
// From one constellation, and the first of them to strike an enemy gives her a Star Jade up to 3, as gcsim's one
// Guarded callback over both gems does. A charged attack fires its gem and a shot for each Star Jade she holds,
// Spending them, and spends no stamina from Ascension 1 while she holds one. Jade Screen stands ahead of her, and a
// Recast or Starshatter shatters it, setting Shock Effect going from two constellations. Starshatter's gems land from a
// Summon where she stands, a standing screen adding its own, and from six constellations she holds 7 Star Jades
// From four constellations, the active member holds Elemental RES while a screen stands, as
// Exquisite be the Jade gives it
export const createNingguangKitBehaviour = ({ readHit, readHits, readSeconds }: KitRecordReader): KitBehaviour => {
  const gems = readHits("strikeGem");
  const piercingFragmentsGems = readHits("piercingFragmentsStrikeGem");
  const chargedAttackGem = readHit("chargedAttackGem");
  const starJadeShot = readHit("starJadeShot");
  const grandeurStarJadeShot = readHit("grandeurStarJadeShot");
  const jadeScreenHit = readHit("jadeScreen");
  const jadeScreenSeconds = readSeconds("jadeScreen");
  const burstGems = readHits("starshatterGem");
  const jadeScreenGems = readHits("jadeScreenGem");
  const normalAttacks = gems.map((gem, index): KitActionBehaviour => {
    const piercingFragmentsGem = takeOne(piercingFragmentsGems, index);
    return {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        let isStarJadeGiven = false;
        const strikeGem: KitHit = {
          ...(combatant.constellationCount >= PIERCING_FRAGMENTS_CONSTELLATION ? piercingFragmentsGem : gem),
          onStrike: (strikeContext, strike) => {
            if (isStarJadeGiven) return;
            isStarJadeGiven = true;
            const starJadeCount = strikeContext.kitEffectState.effects.filter((effect) =>
              checkIsStarJade(effect, strike.combatant.characterId),
            ).length;
            if (starJadeCount < STAR_JADE_MAX_COUNT)
              castStarJade(strikeContext.kitEffectState, strike.combatant.characterId, strike.body.position);
          },
        };
        castKitSummon(
          kitEffectState,
          body,
          combatant,
          Array.from({ length: STRIKE_GEM_COUNT }, () => strikeGem),
          { attackTag: AttackTag.NormalAttack },
        );
      },
    };
  });
  const checkIsJadeScreen = (effect: KitEffect, characterId: number): effect is KitSummon =>
    effect.kind === KitEffectKind.Summon &&
    effect.combatant.characterId === characterId &&
    effect.hits.includes(jadeScreenHit);
  // Shatters the screen Ningguang has standing, if any, and returns it. From two constellations the shatter sets Shock
  // Effect going unless one already stands
  const shatterJadeScreen = ({
    activeCombatant: combatant,
    body,
    kitEffectState,
  }: KitContext): KitSummon | undefined => {
    const jadeScreen = kitEffectState.effects.find((effect) => checkIsJadeScreen(effect, combatant.characterId));
    if (jadeScreen === undefined) return undefined;
    removeKitEffects(kitEffectState, (effect) => effect === jadeScreen);
    if (
      combatant.constellationCount >= SHOCK_EFFECT_CONSTELLATION &&
      !kitEffectState.effects.some((effect) => checkIsShockEffect(effect, combatant.characterId))
    )
      castShockEffect(kitEffectState, combatant.characterId, body.position);
    return jadeScreen;
  };
  return {
    // Starshatter's gems land from a summon cast where Ningguang stands. A screen standing shatters into its own gems,
    // Priced as she stood when she cast it, as gcsim snapshots them with the skill. From six constellations the burst
    // Replaces the Star Jades she holds with 7, which her strikes add none to
    burst: {
      onStart: (context) => {
        const { activeCombatant: combatant, body, kitEffectState } = context;
        castKitSummon(kitEffectState, body, combatant, burstGems, { attackTag: AttackTag.ElementalBurst });
        const jadeScreen = shatterJadeScreen(context);
        if (jadeScreen !== undefined)
          castKitSummon(kitEffectState, body, jadeScreen.combatant, jadeScreenGems, {
            attackTag: AttackTag.ElementalBurst,
          });
        if (combatant.constellationCount < GRANDEUR_CONSTELLATION) return;
        removeKitEffects(kitEffectState, (effect) => checkIsStarJade(effect, combatant.characterId));
        for (let index = 0; index < GRANDEUR_STAR_JADE_COUNT; index++)
          castStarJade(kitEffectState, combatant.characterId, body.position);
      },
    },
    // The charged attack's gem and a shot for each Star Jade Ningguang holds land from a summon cast where she stands,
    // And the jades are spent
    chargedAttack: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const starJades = kitEffectState.effects.filter((effect) => checkIsStarJade(effect, combatant.characterId));
        removeKitEffects(kitEffectState, (effect) => checkIsStarJade(effect, combatant.characterId));
        const shot = starJades.length === GRANDEUR_STAR_JADE_COUNT ? grandeurStarJadeShot : starJadeShot;
        castKitSummon(kitEffectState, body, combatant, [chargedAttackGem, ...starJades.map(() => shot)], {
          attackTag: AttackTag.ChargedAttack,
        });
      },
    },
    getChargedAttackStaminaMultiplier: ({ activeCombatant: combatant, kitEffectState }) =>
      combatant.ascension >= BACKUP_PLAN_ASCENSION &&
      kitEffectState.effects.some((effect) => checkIsStarJade(effect, combatant.characterId))
        ? 0
        : 1,
    normalAttacks,
    // Leaving the field loses the Star Jades, as gcsim clears them on a swap
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (event.kind !== KitEventKind.CharacterSwapped || event.previousCharacterId !== combatant.characterId) return;
      removeKitEffects(kitEffectState, (effect) => checkIsStarJade(effect, combatant.characterId));
    },
    // Exquisite be the Jade's Elemental RES: while a Jade Screen stands, the active member holds 10% of each element's
    // RES
    onStep: ({ activeCombatant, kitEffectState }, combatant, stepSeconds) => {
      if (combatant.constellationCount < EXQUISITE_CONSTELLATION) return;
      if (!kitEffectState.effects.some((effect) => checkIsJadeScreen(effect, combatant.characterId))) return;
      for (const attribute of ElementResistanceAttributes)
        buffKitMember(kitEffectState, activeCombatant.characterId, {
          amount: EXQUISITE_ELEMENTAL_RES_SHARE,
          attribute,
          secondsRemaining: 2 * stepSeconds,
          source: EXQUISITE_SOURCE,
        });
    },
    // Jade Screen is a summon standing 3 metres ahead of Ningguang for its seconds, which lands the skill's hit
    // Round it. Only one stands, so a recast shatters the one before
    skill: {
      onStart: (context) => {
        shatterJadeScreen(context);
        const {
          activeCombatant: combatant,
          body: { facing, height, position },
          kitEffectState,
        } = context;
        // Ahead of a body at its facing lies the bearing -sin and -cos of that facing, as computeFacingAngle reads it
        const screenBody = {
          facing,
          height,
          position: {
            x: position.x - Math.sin(facing) * JADE_SCREEN_OFFSET,
            z: position.z - Math.cos(facing) * JADE_SCREEN_OFFSET,
          },
        };
        castKitSummon(kitEffectState, screenBody, combatant, [jadeScreenHit], {
          attackTag: AttackTag.ElementalSkill,
          secondsRemaining: jadeScreenSeconds,
        });
      },
    },
  };
};
