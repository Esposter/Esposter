import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStance } from "#src/models/kit/KitStance";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { ALOY_CHARACTER_ID } from "#src/services/kit/characters/aloyKit";
import {
  CLEANER_STATUS_ID,
  createDanicaKitBehaviour,
  DANICA_CHARACTER_ID,
  ROYAL_GUARD_STATUS_ID,
  STORM_ANCHOR_ID,
  WILL_TO_CLEANSE_ID,
  WILL_TO_CLEANSE_MAXIMUM,
} from "#src/services/kit/characters/danicaKit";
import { RADIANCE_STELLAR_CONDUCT_STATUS_ID } from "#src/services/kit/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkHasKitShield } from "#src/services/kit/effects/checkHasKitShield";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { gainKitResource } from "#src/services/kit/effects/gainKitResource";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

const DANICA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, DANICA_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createDanica = (ascension = 0, constellationCount = 0): Combatant =>
  createKitCombatant(DANICA_CHARACTER_ID, DANICA_KIT, {
    ascension,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseAttack, value: 1000 }]),
    constellationCount,
    weaponType: WeaponType.Claymore,
  });
const createTestEnemy = () => createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
const findAnchor = (effects: readonly KitEffect[]): KitSummon | undefined =>
  effects.find(
    (effect): effect is KitSummon =>
      effect.kind === KitEffectKind.Summon && effect.id === STORM_ANCHOR_ID && effect.secondsRemaining > 0,
  );
const getStance = ({ kitEffectState: { effects } }: KitContext): KitStance => {
  const stance = findKitStance(effects, DANICA_CHARACTER_ID);
  assert.exists(stance);
  return stance;
};
// Danica on the field with the Storm Anchor down, beside a teammate
const setDownAnchor = (danica: Combatant): KitContext => {
  const context = createKitTestContext(danica, { party: createParty([DANICA_CHARACTER_ID, ALOY_CHARACTER_ID]) });
  DANICA_KIT.elementalSkill.onStart?.(context);
  return context;
};
const fill = ({ kitEffectState }: KitContext): number =>
  gainKitResource(
    kitEffectState,
    DANICA_CHARACTER_ID,
    WILL_TO_CLEANSE_ID,
    WILL_TO_CLEANSE_MAXIMUM,
    WILL_TO_CLEANSE_MAXIMUM,
  );
const comeOnField = (context: KitContext, danica: Combatant): void =>
  DANICA_KIT.onKitEvent?.(
    { characterId: DANICA_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: ALOY_CHARACTER_ID },
    context,
    danica,
  );
// One of the anchor's attacks lands on the first enemy it reaches
const landAnchorAttack = (context: KitContext): void => {
  const { combatant } = getStance(context);
  const hit = takeOne(takeOne(combatant.kit.normalAttacks).hits);
  hit.onStrike?.(context, { body: context.body, combatant, hit, isFirstEnemyStruck: true }, createTestEnemy());
};
const landTeammateHit = (context: KitContext, danica: Combatant, element: Element): void => {
  const teammate = { ...danica, characterId: ALOY_CHARACTER_ID };
  DANICA_KIT.onKitEvent?.(
    { element, enemy: createTestEnemy(), kind: KitEventKind.EnemyHit, striker: teammate },
    { ...context, activeCombatant: teammate },
    danica,
  );
};
const countWillToCleanse = ({ kitEffectState: { effects } }: KitContext): number =>
  countKitResource(effects, DANICA_CHARACTER_ID, WILL_TO_CLEANSE_ID);
const countCoordinatedAttacks = ({ kitEffectState: { effects } }: KitContext): number =>
  effects.filter((effect) => effect.kind === KitEffectKind.Summon && effect.hits.length > 0).length;
const checkHasStatus = ({ kitEffectState: { effects } }: KitContext, id: string): boolean =>
  checkIsKitStatusActive(effects, DANICA_CHARACTER_ID, id);

describe(createDanicaKitBehaviour, () => {
  test("her skill sets down a following anchor for 25 seconds, whose four attacks deal Electro DMG", () => {
    expect.hasAssertions();

    const context = setDownAnchor(createDanica());
    const anchor = findAnchor(context.kitEffectState.effects);
    const { normalAttacks } = getStance(context).combatant.kit;

    expect(anchor?.isFollowing).toBe(true);
    expect(anchor?.secondsRemaining).toBe(25);
    expect(normalAttacks.map(({ hits }) => hits.map(({ element }) => element))).toStrictEqual([
      [Element.Electro],
      [Element.Electro],
      [Element.Electro, Element.Electro],
      [Element.Electro],
    ]);
  });

  test("a recast leaves the standing anchor's seconds as they are", () => {
    expect.hasAssertions();

    const context = setDownAnchor(createDanica());
    stepKitEffects(10, context);
    DANICA_KIT.elementalSkill.onStart?.(context);

    expect(findAnchor(context.kitEffectState.effects)?.secondsRemaining).toBe(15);
  });

  test("a new anchor starts with no Will to Cleanse", () => {
    expect.hasAssertions();

    const danica = createDanica();
    const context = setDownAnchor(danica);
    landTeammateHit(context, danica, Element.Electro);
    stepKitEffects(25, context);
    DANICA_KIT.elementalSkill.onStart?.(context);

    expect(findAnchor(context.kitEffectState.effects)).toBeDefined();
    expect(countWillToCleanse(context)).toBe(0);
  });

  test.each([
    [Element.Electro, 50, 1],
    [Element.Cryo, 50, 1],
    [Element.Pyro, 0, 0],
  ])(
    "a teammate's two %s hits at once give %s Will to Cleanse and %s coordinated attacks",
    (element, will, attacks) => {
      expect.hasAssertions();

      const danica = createDanica();
      const context = setDownAnchor(danica);
      landTeammateHit(context, danica, element);
      landTeammateHit(context, danica, element);

      expect(countWillToCleanse(context)).toBe(will);
      expect(countCoordinatedAttacks(context)).toBe(attacks);
    },
  );

  test("four anchor attacks ready Will to Purge, which skips an attack each use and destroys the anchor on its fifth", () => {
    expect.hasAssertions();

    const context = setDownAnchor(createDanica());
    const { activeCombatant } = context;
    const attackCounts: number[] = [];
    for (let use = 0; use < 5; use++) {
      for (let attack = 0; attack < 4; attack++) landAnchorAttack(context);
      const { combatant } = getStance(context);
      combatant.kit.elementalSkill.onStart?.({ ...context, activeCombatant });
      attackCounts.push(getStance(context).combatant.kit.normalAttacks.length);
    }

    expect(attackCounts).toStrictEqual([3, 2, 1, 1, 1]);
    expect(findAnchor(context.kitEffectState.effects)).toBeUndefined();
    expect(checkHasStatus(context, CLEANER_STATUS_ID)).toBe(false);
  });

  test("coming on the field with a full Will to Cleanse shields the team and resets the anchor", () => {
    expect.hasAssertions();

    const danica = createDanica();
    const context = setDownAnchor(danica);
    stepKitEffects(10, context);
    fill(context);
    comeOnField(context, danica);
    const { effects } = context.kitEffectState;

    expect(checkHasKitShield(effects, DANICA_CHARACTER_ID)).toBe(true);
    expect(checkHasStatus(context, ROYAL_GUARD_STATUS_ID)).toBe(true);
    expect(countWillToCleanse(context)).toBe(0);
    expect(findAnchor(effects)?.secondsRemaining).toBe(25);
  });

  test("maid: Cleaner keeps her from Will to Protect", () => {
    expect.hasAssertions();

    const danica = createDanica();
    const context = setDownAnchor(danica);
    addKitStatus(context.kitEffectState, DANICA_CHARACTER_ID, {
      id: CLEANER_STATUS_ID,
      secondsRemaining: 25,
      stacks: 1,
    });
    fill(context);
    comeOnField(context, danica);

    expect(checkHasStatus(context, ROYAL_GUARD_STATUS_ID)).toBe(false);
    expect(countWillToCleanse(context)).toBe(WILL_TO_CLEANSE_MAXIMUM);
  });

  test("constellation 1 gives her 20 energy for a special skill, once within its 14 seconds", () => {
    expect.hasAssertions();

    const context = setDownAnchor(createDanica(0, 1));
    for (let use = 0; use < 2; use++) {
      for (let attack = 0; attack < 4; attack++) landAnchorAttack(context);
      getStance(context).combatant.kit.elementalSkill.onStart?.(context);
    }

    expect(getPartyMember(context.party, DANICA_CHARACTER_ID).energy).toBe(20);
  });

  test("ascension 1 lowers Electro RES near the anchor, and Cryo RES too under Radiance: Stellar-Conduct", () => {
    expect.hasAssertions();

    const danica = createDanica(1);
    const context = setDownAnchor(danica);
    const enemy = createTestEnemy();
    context.enemyMap.set("", enemy);
    const readReduction = () => {
      DANICA_KIT.onStep?.(context, danica, 0);
      return enemy.statuses.map(({ resistanceReduction }) => resistanceReduction);
    };
    const reduction = readReduction();
    addKitStatus(context.kitEffectState, DANICA_CHARACTER_ID, {
      id: RADIANCE_STELLAR_CONDUCT_STATUS_ID,
      secondsRemaining: 1,
    });

    expect(reduction).toStrictEqual([{ [Element.Electro]: 0.15 }]);
    expect(readReduction()).toStrictEqual([{ [Element.Cryo]: 0.3, [Element.Electro]: 0.3 }]);
  });

  test.each([
    [1000, 0.07],
    [3000, 0.14],
  ])("her Stellar Jubilee at %s ATK adds %s Base DMG Bonus", (value, bonus) => {
    expect.hasAssertions();

    const attributes = computeCharacterAttributes([{ attribute: Attribute.BaseAttack, value }]);

    expect(DANICA_KIT.stellarJubilee?.getBaseDamageBonus?.({ ...createDanica(), attributes })).toBeCloseTo(bonus);
  });
});
