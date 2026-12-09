import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitField } from "#src/models/kit/KitField";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { castKitAction } from "#src/services/kit/castKitAction.test";
import { createYelanKitBehaviour, YELAN_CHARACTER_ID } from "#src/services/kit/characters/yelanKit";
import { LINGER_SECONDS } from "#src/services/kit/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { readCharacterKitRecord } from "#src/services/kit/readCharacterKitRecord.test";
import { stepDeployedKits } from "#src/services/kit/stepDeployedKits";
import { createDeployedCombatant } from "#src/services/party/createDeployedCombatant.test";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const YELAN_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, YELAN_CHARACTER_ID);
const {
  readHits,
  readRecordParameter,
  record: yelanRecord,
  toParameter,
} = await readCharacterKitRecord(YELAN_CHARACTER_ID);
// The seconds stepped as a step runs them: the team's effects, then each deployed kit's clock
const stepYelanSeconds = (context: KitContext, seconds: number): void => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++) {
    stepKitEffects(FIXED_STEP_SECONDS, context);
    stepDeployedKits(context, FIXED_STEP_SECONDS);
  }
};
const createYelanCombatant = (): Combatant =>
  createKitCombatant(YELAN_CHARACTER_ID, YELAN_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    level: 90,
    weaponType: WeaponType.Bow,
  });

// Yelan's passive bonuses at an ascension, on a team of her (Hydro) and members of the given elements
const readPassiveBonuses = (
  ascension: number,
  teamElements: Element[],
): { amount: number; attribute: Attribute }[] | undefined => {
  const combatant = { ...createYelanCombatant(), ascension, element: Element.Hydro };
  const deployedCombatants = [
    createDeployedCombatant(combatant, { isOnField: true }),
    ...teamElements.map((element) =>
      createDeployedCombatant({ ...createYelanCombatant(), element }, { isOnField: false }),
    ),
  ];
  return YELAN_KIT.getPassiveBonuses?.(combatant, 0.5, deployedCombatants, []);
};

describe(createYelanKitBehaviour, () => {
  test("reads each talent multiplier from its proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...YELAN_KIT.normalAttacks.map((action) => takeOne(action.hits).talentMultiplier),
      takeOne(YELAN_KIT.chargedAttack.hits).talentMultiplier,
      YELAN_KIT.plungeCollision.talentMultiplier,
      takeOne(YELAN_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(YELAN_KIT.highPlunge.hits).talentMultiplier,
    ];
    const expectedMultipliers = [0.40678, 0.39044, 0.516, 0.32508, 1.24, 0.568288, 1.136335, 1.419344];

    expect(multipliers).toStrictEqual(expectedMultipliers);
  });

  test("the fully charged arrow lands at its record's hitmark, with its animation", () => {
    expect.hasAssertions();

    const arrowHitmark = Math.round(takeOne(YELAN_KIT.chargedAttack.hits).hitmarkSeconds * 60);

    expect(arrowHitmark).toBe(takeOne(yelanRecord.chargedAttack.hits).hitmarkFrames);
    expect(Math.round(YELAN_KIT.chargedAttack.seconds * 60)).toBe(yelanRecord.chargedAttack.animationFrames);
  });

  test("lingering Lifeline's damage is a share of the caster's Max HP, on its record's hitmark and cooldown", () => {
    expect.hasAssertions();

    const lifelineHit = takeOne(YELAN_KIT.elementalSkill.hits);

    expect(lifelineHit.talentMultiplier).toBe(0);
    expect(lifelineHit.additiveBaseDamageBonus?.(createYelanCombatant())).toBeCloseTo(
      toParameter(takeOne(yelanRecord.skill.hits).multiplier) * 10_000,
    );
    expect(Math.round(lifelineHit.hitmarkSeconds * 60)).toBe(takeOne(yelanRecord.skill.hits).hitmarkFrames);
    expect(YELAN_KIT.skillCooldownSeconds).toBe(toParameter(yelanRecord.skillCooldownSeconds));
  });

  test("depth-Clarion Dice lasts its record's seconds from its hit, costs its record's energy and waves each second of it", () => {
    expect.hasAssertions();

    const field = castKitAction(YELAN_KIT.elementalBurst, createYelanCombatant()).effects.find(
      (effect): effect is KitField => effect.kind === KitEffectKind.Field,
    );
    const kitEffectState: KitEffectState = { effects: [] };
    field?.onTick(createKitTestContext(createYelanCombatant(), { kitEffectState }), 0);
    const throws = kitEffectState.effects.find((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon);

    expect(field?.secondsRemaining).toBeCloseTo(
      toKitSeconds(takeOne(yelanRecord.burst.hits).hitmarkFrames) +
        readRecordParameter("depthClarionDiceSeconds") +
        LINGER_SECONDS,
    );
    expect(field?.tickIntervalSeconds).toBe(1);

    const { burstEnergyCost } = yelanRecord;
    assert(burstEnergyCost !== undefined);

    expect(YELAN_KIT.burstEnergyCost).toBe(toParameter(burstEnergyCost));
    expect(throws?.hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60))).toStrictEqual(
      readHits("exquisiteThrow").map(({ hitmarkFrames }) => hitmarkFrames),
    );
  });

  test("a Lingering Lifeline hit throws Exquisite Throws only while Depth-Clarion Dice's field stands", () => {
    expect.hasAssertions();

    const lifelineHit = takeOne(YELAN_KIT.elementalSkill.hits);
    const strike = (effects: KitEffect[]): KitEffect[] => {
      const combatant = createYelanCombatant();
      const kitEffectState: KitEffectState = { effects };
      const context = createKitTestContext(combatant, { kitEffectState });
      lifelineHit.onStrike?.(
        context,
        { body: context.body, combatant, hit: lifelineHit },
        createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      );
      return kitEffectState.effects;
    };
    const field = castKitAction(YELAN_KIT.elementalBurst, createYelanCombatant()).effects.find(
      (effect): effect is KitField => effect.kind === KitEffectKind.Field,
    );

    expect(strike([]).filter((effect) => effect.kind === KitEffectKind.Summon)).toStrictEqual([]);
    expect(strike(field ? [field] : []).filter((effect) => effect.kind === KitEffectKind.Summon)).toHaveLength(1);
  });

  test("yelan's Breakthrough Barb is rolled on each Lingering Lifeline hit", () => {
    expect.hasAssertions();

    const lifelineHit = takeOne(YELAN_KIT.elementalSkill.hits);
    const rollStrike = (random: number): number => {
      const combatant = createYelanCombatant();
      const kitEffectState: KitEffectState = { effects: [] };
      const context = createKitTestContext(combatant, { kitEffectState, random: () => random });
      lifelineHit.onStrike?.(
        context,
        { body: context.body, combatant, hit: lifelineHit },
        createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      );
      return countKitResource(kitEffectState.effects, YELAN_CHARACTER_ID, "yelan-breakthrough-barb");
    };

    expect([rollStrike(0.33), rollStrike(0.34)]).toStrictEqual([1, 0]);
  });

  test("a Constellation 1 switch adds one Lingering Lifeline charge", () => {
    expect.hasAssertions();

    expect(YELAN_KIT.getSkillChargeBonus?.({ ...createYelanCombatant(), constellationCount: 1 })).toBe(1);
  });

  test("a Constellation 0 switch adds no Lingering Lifeline charge", () => {
    expect.hasAssertions();

    expect(YELAN_KIT.getSkillChargeBonus?.({ ...createYelanCombatant(), constellationCount: 0 })).toBe(0);
  });

  test("a passive takes effect at its ascension phase: the active character's DMG rises each second", () => {
    expect.hasAssertions();

    const combatant = { ...createYelanCombatant(), ascension: 4 };
    const kitEffectState = castKitAction(YELAN_KIT.elementalBurst, combatant);
    const context = createKitTestContext(combatant, { kitEffectState });
    const readDamageBonus = (): number | undefined =>
      kitEffectState.effects.find(
        (effect): effect is KitBuff =>
          effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.AllDamageBonus,
      )?.amount;
    stepYelanSeconds(context, takeOne(YELAN_KIT.elementalBurst.hits).hitmarkSeconds + 0.5);
    const firstSecond = readDamageBonus();
    stepYelanSeconds(context, 1);
    const secondSecond = readDamageBonus();
    stepYelanSeconds(context, 1);
    const thirdSecond = readDamageBonus();
    stepYelanSeconds(context, 12);
    const cappedSecond = readDamageBonus();

    expect(firstSecond).toBeCloseTo(0.01, 5);
    expect(secondSecond).toBeCloseTo(0.045, 5);
    expect(thirdSecond).toBeCloseTo(0.08, 5);
    expect(cappedSecond).toBeCloseTo(0.5, 5);
  });

  test("a passive does not take effect below its ascension phase: no DMG bonus at Ascension 3", () => {
    expect.hasAssertions();

    const combatant = { ...createYelanCombatant(), ascension: 3 };
    const kitEffectState = castKitAction(YELAN_KIT.elementalBurst, combatant);
    const context = createKitTestContext(combatant, { kitEffectState });
    stepYelanSeconds(context, takeOne(YELAN_KIT.elementalBurst.hits).hitmarkSeconds + 2.5);

    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff)).toStrictEqual([]);
  });
});

describe("ascension 1", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(readPassiveBonuses(1, [Element.Pyro])).toStrictEqual([{ amount: 0.12, attribute: Attribute.HealthPercent }]);
    expect(readPassiveBonuses(1, [Element.Pyro, Element.Electro, Element.Cryo])).toStrictEqual([
      { amount: 0.3, attribute: Attribute.HealthPercent },
    ]);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(readPassiveBonuses(0, [Element.Pyro])).toStrictEqual([]);
  });
});
