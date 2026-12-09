import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKinichKitBehaviour, KINICH_CHARACTER_ID } from "#src/services/kit/characters/kinichKit";
import { NIGHTSOUL_BLESSING_STATUS_ID, NIGHTSOUL_POINTS_ID } from "#src/services/kit/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

const KINICH_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, KINICH_CHARACTER_ID);

const createKinichCombatant = (): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: KINICH_CHARACTER_ID,
  constellationCount: 0,
  elementalResonances: [],
  kit: KINICH_KIT,
  level: 90,
});

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

// Kinich three metres east of the enemy at the origin, pressing his skill at it, the blind spot's side drawn from the
// Given random source. The blind spot lies a quarter turn either side of his bearing from that enemy: a draw below
// One half puts it at z = 3, one half or above at z = -3
const createBlessingContext = (random: () => number) => {
  const target = createKitEnemy(enemyTables, { x: 0, z: 0 });
  const context = createKitTestContext(createKinichCombatant(), {
    body: createKitBody({ x: 3, z: 0 }),
    enemyMap: new Map([["enemy", target]]),
    enemyTables,
    random,
  });
  KINICH_KIT.elementalSkill.onStart?.(context, target);
  return context;
};

const countKinichPoints = (context: ReturnType<typeof createBlessingContext>) =>
  countKitResource(context.kitEffectState.effects, KINICH_CHARACTER_ID, NIGHTSOUL_POINTS_ID);

describe(createKinichKitBehaviour, () => {
  const OTHER_CHARACTER_ID = 10_000_107;
  const BLIND_SPOT_POSITION = { x: 0, z: -3 };

  test("reads each talent multiplier, cooldown and cost from his proud skill groups, to four decimal places", () => {
    expect.hasAssertions();

    const multipliers = [
      ...KINICH_KIT.normalAttacks.map(({ hits }) => hits[0]?.talentMultiplier),
      KINICH_KIT.chargedAttack.hits[0]?.talentMultiplier,
      KINICH_KIT.plungeCollision.talentMultiplier,
      KINICH_KIT.lowPlunge.hits[0]?.talentMultiplier,
      KINICH_KIT.highPlunge.hits[0]?.talentMultiplier,
      KINICH_KIT.elementalBurst.hits[0]?.talentMultiplier,
    ].map((multiplier) => Number(multiplier?.toFixed(4)));

    expect(multipliers).toStrictEqual([0.9899, 0.829, 1.235, 0.4842, 0.7459, 1.4914, 1.8629, 1.34]);
    expect([
      KINICH_KIT.chargedAttackStamina,
      KINICH_KIT.skillCooldownSeconds,
      KINICH_KIT.burstCooldownSeconds,
      KINICH_KIT.burstEnergyCost,
    ]).toStrictEqual([50, 18, 18, 70]);
  });

  test("lands his charged attack's three thrusts at their hitmarks, and his burst's hit at 161 frames", () => {
    expect.hasAssertions();
    expect({
      burstHitmarkSeconds: KINICH_KIT.elementalBurst.hits.map(({ hitmarkSeconds }) => hitmarkSeconds),
      chargedAttackHitmarkSeconds: KINICH_KIT.chargedAttack.hits.map(({ hitmarkSeconds }) => hitmarkSeconds),
    }).toStrictEqual({ burstHitmarkSeconds: [161 / 60], chargedAttackHitmarkSeconds: [71 / 60, 95 / 60, 119 / 60] });
  });

  test("the burst calls the Ajaw, whose six lasers fall 145 or 150 frames apart as the world's random source draws", () => {
    expect.hasAssertions();

    const rolls = [0, 0.5, 0.99, 0.49, 0.75];
    const kitEffectState: KitEffectState = { effects: [] };
    KINICH_KIT.elementalBurst.onStart?.(
      createKitTestContext(createKinichCombatant(), { kitEffectState, random: () => rolls.shift() ?? 0 }),
    );
    const ajaw = takeOne(kitEffectState.effects);
    assert(ajaw.kind === KitEffectKind.Summon);

    expect(ajaw.attackTag).toBe(AttackTag.ElementalBurst);
    expect(ajaw.hits.map(({ hitmarkSeconds }) => hitmarkSeconds * 60)).toStrictEqual([253, 398, 548, 698, 843, 993]);
    expect(Number(ajaw.hits[0]?.talentMultiplier.toFixed(4))).toBe(1.2074);
  });

  test("the skill's press enters the Nightsoul Blessing with no points, which gain two a second, and the blessing lasts ten and a sixth seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKinichCombatant());
    KINICH_KIT.elementalSkill.onStart?.(context);
    stepKitSeconds(context, 5);

    expect(countKitResource(context.kitEffectState.effects, KINICH_CHARACTER_ID, NIGHTSOUL_POINTS_ID)).toBeCloseTo(10);

    stepKitSeconds(context, 6);

    expect(
      findKitStatus(context.kitEffectState.effects, KINICH_CHARACTER_ID, NIGHTSOUL_BLESSING_STATUS_ID),
    ).toBeUndefined();
    expect(countKitResource(context.kitEffectState.effects, KINICH_CHARACTER_ID, NIGHTSOUL_POINTS_ID)).toBe(0);
  });

  test("the skill's press enters the Nightsoul Blessing with its two Loop Shots as the blessing's normal attacks", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKinichCombatant());
    KINICH_KIT.elementalSkill.onStart?.(context);
    const stance = findKitStance(context.kitEffectState.effects, KINICH_CHARACTER_ID);

    expect(
      stance?.combatant.kit.normalAttacks.map(({ hits }) => hits.map(({ hitmarkSeconds }) => hitmarkSeconds)),
    ).toStrictEqual([
      [toKitSeconds(30), toKitSeconds(38)],
      [toKitSeconds(31), toKitSeconds(38)],
    ]);
  });

  test("from Constellation 2 each enemy his Elemental Skill hits loses 30% Dendro RES for 6 seconds, and below it none", () => {
    expect.hasAssertions();

    const statusesAt = (constellationCount: number) =>
      KINICH_KIT.elementalSkill.hits.map(({ enemyStatus }) =>
        enemyStatus?.({ ...createKinichCombatant(), constellationCount }, 1),
      );

    expect({ below: statusesAt(1), from: statusesAt(2) }).toStrictEqual({
      below: KINICH_KIT.elementalSkill.hits.map(() => undefined),
      from: KINICH_KIT.elementalSkill.hits.map(() => ({
        damageTakenBonus: 0,
        id: "kinich-constellation-2",
        resistanceReduction: { [Element.Dendro]: 0.3 },
        secondsRemaining: 6,
      })),
    });
  });

  test("each Loop Shot gains three Nightsoul points as it starts", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKinichCombatant());
    KINICH_KIT.elementalSkill.onStart?.(context);
    const stance = findKitStance(context.kitEffectState.effects, KINICH_CHARACTER_ID);
    assert.exists(stance);
    const [loopShot] = stance.combatant.kit.normalAttacks;
    loopShot?.onStart?.(context);

    expect(countKinichPoints(context)).toBe(3);
  });

  test("from Constellation 4 a Loop Shot restores 5 Energy once every 2.8 seconds, and his burst deals 70% more DMG", () => {
    expect.hasAssertions();

    const combatant = { ...createKinichCombatant(), constellationCount: 4 };
    const context = createKitTestContext(combatant, { party: createParty([KINICH_CHARACTER_ID]) });
    KINICH_KIT.elementalSkill.onStart?.(context);
    const stance = findKitStance(context.kitEffectState.effects, KINICH_CHARACTER_ID);
    assert.exists(stance);
    const [loopShot] = stance.combatant.kit.normalAttacks;
    const readEnergy = () => getPartyMember(context.party, KINICH_CHARACTER_ID).energy;
    const energies = [readEnergy()];
    loopShot?.onStart?.(context);
    energies.push(readEnergy());
    loopShot?.onStart?.(context);
    energies.push(readEnergy());
    stepKitSeconds(context, 2.8);
    loopShot?.onStart?.(context);
    energies.push(readEnergy());
    const enemy = createKitEnemy(enemyTables, { x: 0, z: 0 });
    const burstBonus = KINICH_KIT.getStrikeDamageBonus?.(
      {
        attackTag: AttackTag.ElementalBurst,
        body: createKitBody({ x: 0, z: 0 }),
        combatant,
        hit: takeOne(KINICH_KIT.elementalBurst.hits),
      },
      enemy,
      context.party,
      context.kitEffectState.effects,
    );

    expect({
      burstBonus,
      energyGained: energies.slice(1).map((energy, index) => energy - takeOne(energies, index)),
    }).toStrictEqual({ burstBonus: 0.7, energyGained: [5, 0, 5] });
  });

  test("kinich standing in the blind spot at its thirtieth frame gains four points on top of the Blessing's", () => {
    expect.hasAssertions();

    const context = createBlessingContext(() => 0.9);
    stepKitSeconds(context, toKitSeconds(15));
    context.body.position = BLIND_SPOT_POSITION;
    stepKitSeconds(context, toKitSeconds(45));

    expect(countKinichPoints(context)).toBeCloseTo(6);
  });

  test("kinich outside the blind spot at its thirtieth frame gains none of its four points", () => {
    expect.hasAssertions();

    const context = createBlessingContext(() => 0.9);
    stepKitSeconds(context, toKitSeconds(60));

    expect(countKinichPoints(context)).toBeCloseTo(2);
  });

  test("a blind spot drawn to the other side gives Kinich nothing where the first would have been", () => {
    expect.hasAssertions();

    const context = createBlessingContext(() => 0.1);
    stepKitSeconds(context, toKitSeconds(15));
    context.body.position = BLIND_SPOT_POSITION;
    stepKitSeconds(context, toKitSeconds(45));

    expect(countKinichPoints(context)).toBeCloseTo(2);
  });

  test("a character other than Kinich standing in the blind spot gives Kinich nothing", () => {
    expect.hasAssertions();

    const context = createBlessingContext(() => 0.9);
    stepKitSeconds(context, toKitSeconds(15));
    context.body.position = BLIND_SPOT_POSITION;
    context.activeCombatant = { ...createKinichCombatant(), characterId: OTHER_CHARACTER_ID };
    stepKitSeconds(context, toKitSeconds(45));

    expect(countKinichPoints(context)).toBeCloseTo(2);
  });

  test("a blind spot's four points come once, however often Kinich enters it afterwards", () => {
    expect.hasAssertions();

    const context = createBlessingContext(() => 0.9);
    stepKitSeconds(context, toKitSeconds(15));
    context.body.position = BLIND_SPOT_POSITION;
    stepKitSeconds(context, toKitSeconds(30));
    context.body.position = { x: 3, z: 0 };
    stepKitSeconds(context, toKitSeconds(15));
    context.body.position = BLIND_SPOT_POSITION;
    stepKitSeconds(context, toKitSeconds(60));

    expect(countKinichPoints(context)).toBeCloseTo(8);
  });
});
