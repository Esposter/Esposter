import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitShield } from "#src/models/kit/KitShield";
import type { KitStrike } from "#src/models/kit/KitStrike";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createYanfeiKitBehaviour, YANFEI_CHARACTER_ID } from "#src/services/kit/characters/yanfeiKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSummon } from "#src/services/kit/effects/stepKitSummon";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const YANFEI_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, YANFEI_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createYanfeiCombatant = (constellationCount = 0): Combatant =>
  createKitCombatant(YANFEI_CHARACTER_ID, YANFEI_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    constellationCount,
    level: 90,
    weaponType: WeaponType.Catalyst,
  });
// The hits of the summons a charged attack of Yanfei's at the ascension casts once its hit lands the CRIT hits given on
// An enemy, the charged attack's own first, as [element, talent multiplier, attack tag, radius]
const landCriticalChargedAttack = (ascension: number, criticalHitCount = 1) => {
  const combatant: Combatant = { ...createYanfeiCombatant(), ascension };
  const context = createKitTestContext(combatant);
  YANFEI_KIT.chargedAttack.onStart?.(context);
  const readSummonHits = () =>
    context.kitEffectState.effects
      .filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon)
      .flatMap(({ hits }) => hits);
  const hit = takeOne(readSummonHits());
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  for (let index = 0; index < criticalHitCount; index++)
    YANFEI_KIT.onKitEvent?.(
      { enemy, hit, isCritical: true, isDefeated: false, kind: KitEventKind.DamageTaken, striker: combatant },
      context,
      combatant,
    );
  return readSummonHits().map(({ attackTag, element, hitArea, talentMultiplier }) => [
    element,
    talentMultiplier,
    attackTag,
    hitArea.radius,
  ]);
};

// The seal statuses of the effects held, as the kit counts them
const countSealStatuses = (effects: KitEffect[]): number =>
  effects.filter((effect) => effect.kind === KitEffectKind.Status && effect.id.startsWith("yanfei-seal")).length;

// The summons the kit holds, in the order they were cast
const readSummons = (context: KitContext): KitSummon[] =>
  context.kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon);

// The CRIT Rate a strike of hers gains on an enemy at the health share given
const getStrikeCriticalRateBonus = (strike: KitStrike, healthShare: number): number => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  return (
    YANFEI_KIT.getStrikeCriticalRateBonus?.(
      strike,
      { ...enemy, health: healthShare * enemy.maxHealth },
      createParty([YANFEI_CHARACTER_ID]),
      [],
    ) ?? 0
  );
};

const getCriticalRateBonus = (constellationCount: number, healthShare: number): number => {
  const combatant = createYanfeiCombatant(constellationCount);
  return getStrikeCriticalRateBonus(
    {
      attackTag: AttackTag.ChargedAttack,
      body: createKitTestContext(combatant).body,
      combatant,
      hit: takeOne(YANFEI_KIT.chargedAttack.hits),
    },
    healthShare,
  );
};

describe(createYanfeiKitBehaviour, () => {
  test("the charged attack spends the Scarlet Seals it starts with, and their count sets its radius", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = {
      effects: [
        { characterId: YANFEI_CHARACTER_ID, id: "yanfei-seal-0", kind: KitEffectKind.Status, secondsRemaining: 10 },
        { characterId: YANFEI_CHARACTER_ID, id: "yanfei-seal-1", kind: KitEffectKind.Status, secondsRemaining: 10 },
      ],
    };

    YANFEI_KIT.chargedAttack.onStart?.(createKitTestContext(createYanfeiCombatant(), { kitEffectState }));

    expect(countSealStatuses(kitEffectState.effects)).toBe(0);

    const [summon] = kitEffectState.effects;
    if (summon?.kind !== KitEffectKind.Summon) throw new Error("the charged attack casts no summon");

    // Two seals give the charge's 3.5 metres, which the targeting area's 5 metres are added to
    expect(summon.hits[0]?.hitArea.radius).toBeCloseTo(8.5);
  });

  test("constellation 6 holds a fourth Scarlet Seal, where three is the most before it", () => {
    expect.hasAssertions();

    const hit = YANFEI_KIT.elementalSkill.hits[0];
    if (!hit?.onStrike) throw new Error("Signed Edict has no seal on hit");
    const combatant = createYanfeiCombatant(6);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });

    hit.onStrike(context, { body: context.body, combatant, hit }, createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""));

    expect(countSealStatuses(kitEffectState.effects)).toBe(4);
  });

  test("a Constellation 2 switch adds 20% CRIT Rate to her Charged Attacks on an enemy below half HP", () => {
    expect.hasAssertions();

    expect(getCriticalRateBonus(2, 0.4)).toBe(0.2);
  });

  test("a Constellation 1 switch, or an enemy at half HP, adds no CRIT Rate to her Charged Attacks", () => {
    expect.hasAssertions();

    expect([getCriticalRateBonus(1, 0.4), getCriticalRateBonus(2, 0.5)]).toStrictEqual([0, 0]);
  });

  test("a Constellation 2 switch's CRIT Rate reaches her charged attack's own strikes", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createYanfeiCombatant(2));
    YANFEI_KIT.chargedAttack.onStart?.(context);
    const strikes: KitStrike[] = [];
    stepKitSummon(takeOne(readSummons(context)), 2, context.body.position, strikes, context);

    expect(getStrikeCriticalRateBonus(takeOne(strikes), 0.4)).toBe(0.2);
  });
});

describe("blazing Eye", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(landCriticalChargedAttack(4).slice(1)).toStrictEqual([[Element.Pyro, 0.8, AttackTag.ChargedAttack, 3.5]]);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(landCriticalChargedAttack(3)).toHaveLength(1);
  });

  test("a charged attack sets off one Blazing Eye however many of its strikes are CRIT hits", () => {
    expect.hasAssertions();

    expect(landCriticalChargedAttack(4, 2)).toHaveLength(2);
  });

  test("a Constellation 2 switch's CRIT Rate reaches Blazing Eye's strikes, as they are Charged Attacks", () => {
    expect.hasAssertions();

    const combatant: Combatant = { ...createYanfeiCombatant(2), ascension: 4 };
    const context = createKitTestContext(combatant);
    YANFEI_KIT.chargedAttack.onStart?.(context);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    YANFEI_KIT.onKitEvent?.(
      {
        enemy,
        hit: takeOne(takeOne(readSummons(context)).hits),
        isCritical: true,
        isDefeated: false,
        kind: KitEventKind.DamageTaken,
        striker: combatant,
      },
      context,
      combatant,
    );
    const strikes: KitStrike[] = [];
    stepKitSummon(takeOne(readSummons(context), 1), 2, context.body.position, strikes, context);

    expect(getStrikeCriticalRateBonus(takeOne(strikes), 0.4)).toBe(0.2);
  });
});

describe("done deal's shield", () => {
  test("at four constellations, Done Deal casts a Pyro shield of 45% of Yanfei's Max HP for 15 seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createYanfeiCombatant(4));
    YANFEI_KIT.elementalBurst.onStart?.(context);
    const shields = context.kitEffectState.effects.filter(
      (effect): effect is KitShield => effect.kind === KitEffectKind.Shield,
    );

    expect(
      shields.map(({ element, health, secondsRemaining }) => ({ element, health, secondsRemaining })),
    ).toStrictEqual([{ element: Element.Pyro, health: 4500, secondsRemaining: 15 }]);
  });

  test("below four constellations, Done Deal casts no shield", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createYanfeiCombatant(3));
    YANFEI_KIT.elementalBurst.onStart?.(context);

    expect(context.kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Shield)).toStrictEqual([]);
  });
});
