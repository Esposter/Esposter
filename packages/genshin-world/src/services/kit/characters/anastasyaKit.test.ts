import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitStance } from "#src/models/kit/KitStance";
import type { KitStatus } from "#src/models/kit/KitStatus";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { StellarReactionType } from "#src/models/combat/StellarReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { ALOY_CHARACTER_ID } from "#src/services/kit/characters/aloyKit";
import {
  ANASTASYA_CHARACTER_ID,
  createAnastasyaKitBehaviour,
  HONOR_SEAL_STATUS_ID,
  LOVE_SEAL_STATUS_ID,
  NEW_WORLD_STATUS_ID,
  PALESTAR_CROWN_ID,
  TRIUMPH_STATUS_ID,
} from "#src/services/kit/characters/anastasyaKit";
import { RADIANCE_STELLAR_CONDUCT_STATUS_ID } from "#src/services/kit/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

const ANASTASYA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, ANASTASYA_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createAnastasya = (ascension = 0, constellationCount = 0): Combatant =>
  createKitCombatant(ANASTASYA_CHARACTER_ID, ANASTASYA_KIT, {
    ascension,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseAttack, value: 1000 }]),
    constellationCount,
    weaponType: WeaponType.Bow,
  });
// Anastasya on the field beside one teammate
const createTeamContext = (anastasya: Combatant): KitContext =>
  createKitTestContext(anastasya, {
    characterIdCombatantMap: new Map([
      [ALOY_CHARACTER_ID, { ...anastasya, characterId: ALOY_CHARACTER_ID }],
      [ANASTASYA_CHARACTER_ID, anastasya],
    ]),
    party: createParty([ANASTASYA_CHARACTER_ID, ALOY_CHARACTER_ID]),
  });
const getHoldAction = (): KitAction => {
  const hold = ANASTASYA_KIT.elementalSkillHolds?.[0];
  assert.exists(hold);
  return hold.action;
};
const getStance = ({ kitEffectState: { effects } }: KitContext): KitStance => {
  const stance = findKitStance(effects, ANASTASYA_CHARACTER_ID);
  assert.exists(stance);
  return stance;
};
const getCrown = ({ kitEffectState: { effects } }: KitContext): KitSummon => {
  const crown = effects.find(
    (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon && effect.id === PALESTAR_CROWN_ID,
  );
  assert.exists(crown);
  return crown;
};
const findStatus = ({ kitEffectState: { effects } }: KitContext, id: string): KitStatus | undefined =>
  findKitStatus(effects, ANASTASYA_CHARACTER_ID, id);
// The Stellar reactions the hits that would land now are dealt as, a Cryo hit as none
const readLandingReactions = (hits: readonly KitHit[], context: KitContext): (StellarReactionType | undefined)[] =>
  hits
    .filter(({ landsWhen }) => landsWhen === undefined || landsWhen(context))
    .map(({ stellarReactionType }) => stellarReactionType);
const swap = (context: KitContext, anastasya: Combatant, characterId: number, previousCharacterId: number): void =>
  ANASTASYA_KIT.onKitEvent?.(
    { characterId, kind: KitEventKind.CharacterSwapped, previousCharacterId },
    context,
    anastasya,
  );
const expire = (context: KitContext, anastasya: Combatant, id: string): void => {
  const effect = findStatus(context, id);
  assert.exists(effect);
  context.kitEffectState.effects = context.kitEffectState.effects.filter((other) => other !== effect);
  ANASTASYA_KIT.onKitEvent?.({ effect, kind: KitEventKind.EffectExpired }, context, anastasya);
};
// The hits her last summon that is not the crown lands, which an Unsealing skill casts
const countStrikes = ({ kitEffectState: { effects } }: KitContext): number =>
  effects.filter((effect) => effect.kind === KitEffectKind.Summon && effect.id !== PALESTAR_CROWN_ID).length;
// The CRIT DMG each member gains from her skill's Accolades
const readAccolades = (constellationCount: number): [number, number][] => {
  const context = createTeamContext(createAnastasya(1, constellationCount));
  ANASTASYA_KIT.elementalSkill.onStart?.(context);
  return context.kitEffectState.effects.flatMap((effect) =>
    effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.CriticalDamage
      ? [[effect.characterId, effect.amount]]
      : [],
  );
};

describe(createAnastasyaKitBehaviour, () => {
  test("a tap sets a following crown for ten attacks of two hits, one every two seconds", () => {
    expect.hasAssertions();

    const context = createTeamContext(createAnastasya());
    ANASTASYA_KIT.elementalSkill.onStart?.(context);
    const crown = getCrown(context);

    expect(crown.isFollowing).toBe(true);
    expect(readLandingReactions(crown.hits, context)).toStrictEqual(Array.from({ length: 20 }, () => undefined));
    expect(takeOne(crown.hits).hitmarkSeconds).toBe(2);
  });

  test.each([
    [StellarReactionType.StellarConduct, RADIANCE_STELLAR_CONDUCT_STATUS_ID],
    [StellarReactionType.StellarSwirl, undefined],
  ])("under Radiance: %s the last hit of a spear attack and of a crown attack is dealt as it", (reaction, statusId) => {
    expect.hasAssertions();

    const anastasya = createAnastasya();
    const context = createTeamContext(anastasya);
    ANASTASYA_KIT.elementalSkill.onStart?.(context);
    getHoldAction().onStart?.(context);
    if (statusId === undefined)
      ANASTASYA_KIT.onKitEvent?.(
        {
          enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
          kind: KitEventKind.ReactionTriggered,
          reactions: [{ reactionType: ReactionType.StellarSwirl }],
          striker: anastasya,
        },
        context,
        anastasya,
      );
    else addKitStatus(context.kitEffectState, ANASTASYA_CHARACTER_ID, { id: statusId, secondsRemaining: 1 });
    const { normalAttacks } = getStance(context).combatant.kit;

    expect(normalAttacks.map(({ hits }) => readLandingReactions(hits, context))).toStrictEqual([
      [reaction],
      [undefined, reaction],
      [reaction],
      [undefined, undefined, reaction],
      [undefined, undefined, reaction],
    ]);
    expect(readLandingReactions(getCrown(context).hits, context).slice(0, 2)).toStrictEqual([undefined, reaction]);
  });

  test("to the New World lengthens the crown by its 20 seconds and adds a Stellar-Conduct hit to each attack", () => {
    expect.hasAssertions();

    const context = createTeamContext(createAnastasya());
    ANASTASYA_KIT.elementalSkill.onStart?.(context);
    const { secondsRemaining } = getCrown(context);
    ANASTASYA_KIT.elementalBurst.onStart?.(context);
    const crown = getCrown(context);

    expect(crown.secondsRemaining - secondsRemaining).toBe(20);
    expect(readLandingReactions(crown.hits, context).slice(0, 3)).toStrictEqual([
      undefined,
      undefined,
      StellarReactionType.StellarConduct,
    ]);
    expect(findStatus(context, NEW_WORLD_STATUS_ID)?.secondsRemaining).toBe(20);
  });

  test("she is sealed as she leaves the field in To the New World, and its end gives Triumph as she comes back", () => {
    expect.hasAssertions();

    const anastasya = createAnastasya();
    const context = createTeamContext(anastasya);
    ANASTASYA_KIT.elementalSkill.onStart?.(context);
    ANASTASYA_KIT.elementalBurst.onStart?.(context);
    swap(context, anastasya, ALOY_CHARACTER_ID, ANASTASYA_CHARACTER_ID);
    expire(context, anastasya, LOVE_SEAL_STATUS_ID);
    const strikeCount = countStrikes(context);
    swap(context, anastasya, ANASTASYA_CHARACTER_ID, ALOY_CHARACTER_ID);

    expect(countStrikes(context) - strikeCount).toBe(1);
  });

  test("coming back before her seal ends readies no Triumph", () => {
    expect.hasAssertions();

    const anastasya = createAnastasya();
    const context = createTeamContext(anastasya);
    ANASTASYA_KIT.elementalSkill.onStart?.(context);
    ANASTASYA_KIT.elementalBurst.onStart?.(context);
    swap(context, anastasya, ALOY_CHARACTER_ID, ANASTASYA_CHARACTER_ID);
    swap(context, anastasya, ANASTASYA_CHARACTER_ID, ALOY_CHARACTER_ID);

    expect(findStatus(context, LOVE_SEAL_STATUS_ID)).toBeUndefined();
    expect(findStatus(context, TRIUMPH_STATUS_ID)).toBeUndefined();
  });

  test("the Evernight Yields to Dawn lengthens the stance, and its seal's end gives Doom's three stages in order", () => {
    expect.hasAssertions();

    const anastasya = createAnastasya();
    const context = createTeamContext(anastasya);
    getHoldAction().onStart?.(context);
    const { combatant, secondsRemaining } = getStance(context);
    combatant.kit.elementalBurst.onStart?.(context);
    const lengthenedSeconds = getStance(context).secondsRemaining;
    expire(context, anastasya, HONOR_SEAL_STATUS_ID);
    const landedHitCounts: number[] = [];
    for (let stage = 0; stage < 3; stage++) {
      getStance(context).combatant.kit.elementalSkill.onStart?.(context);
      const strike = context.kitEffectState.effects.findLast(
        (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
      );
      landedHitCounts.push(readLandingReactions(strike?.hits ?? [], context).length);
    }

    expect(secondsRemaining).toBe(15);
    expect(lengthenedSeconds).toBe(29);
    expect(landedHitCounts).toStrictEqual([6, 1, 1]);
    expect(ANASTASYA_KIT.checkIsSkillCooldownWaived?.(context)).toBe(false);
  });

  test("accolades raise the whole team's CRIT DMG by 12%, and by 130% of it from Constellation 4", () => {
    expect.hasAssertions();

    expect(readAccolades(0)).toStrictEqual([
      [ANASTASYA_CHARACTER_ID, 0.12],
      [ALOY_CHARACTER_ID, 0.12],
    ]);
    expect(readAccolades(4)).toStrictEqual([
      [ANASTASYA_CHARACTER_ID, 0.156],
      [ALOY_CHARACTER_ID, 0.156],
    ]);
  });
});
