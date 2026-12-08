import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { ARLECCHINO_CHARACTER_ID, createArlecchinoKitBehaviour } from "#src/services/kit/characters/arlecchinoKit";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const ARLECCHINO_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, ARLECCHINO_CHARACTER_ID);
const createArlecchinoCombatant = (ascension: number): Combatant => ({
  ascension,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: ARLECCHINO_CHARACTER_ID,
  constellationCount: 0,
  elementalResonances: [],
  kit: ARLECCHINO_KIT,
  level: 90,
});
const createConstellationCombatant = (constellationCount: number): Combatant => ({
  ...createArlecchinoCombatant(0),
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseAttack, value: 1000 }]),
  constellationCount,
});
const toFrames = (seconds: number) => Math.round(seconds * 60);

describe(createArlecchinoKitBehaviour, () => {
  test("reads her six strikes, charged attack and plunges from her proud attack group", () => {
    expect.hasAssertions();

    const multipliers = [
      ...ARLECCHINO_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      takeOne(ARLECCHINO_KIT.chargedAttack.hits).talentMultiplier,
      ARLECCHINO_KIT.plungeCollision.talentMultiplier,
      takeOne(ARLECCHINO_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(ARLECCHINO_KIT.highPlunge.hits).talentMultiplier,
    ];
    // The fourth strike's two hits both read index 3
    const expectedMultipliers = [
      0.475, 0.5211, 0.6539, 0.3715, 0.3715, 0.6998, 0.8538, 0.9082, 0.6393, 1.2784, 1.5968,
    ].map((expectedMultiplier) => expect.closeTo(expectedMultiplier, 3));

    expect(multipliers).toStrictEqual(expectedMultipliers);
  });

  test("lands her strikes at gcsim's hitmarks, the fourth's two hits at 24 and 35 frames", () => {
    expect.hasAssertions();

    expect(
      ARLECCHINO_KIT.normalAttacks.map((action) => ({
        frames: toFrames(action.seconds),
        hitmarks: action.hits.map(({ hitmarkSeconds }) => toFrames(hitmarkSeconds)),
      })),
    ).toStrictEqual([
      { frames: 24, hitmarks: [11] },
      { frames: 31, hitmarks: [16] },
      { frames: 39, hitmarks: [17] },
      { frames: 55, hitmarks: [24, 35] },
      { frames: 43, hitmarks: [21] },
      { frames: 59, hitmarks: [44] },
    ]);
  });

  test("the charged attack lands at 37 frames of 60, and costs 25 stamina", () => {
    expect.hasAssertions();

    expect(toFrames(ARLECCHINO_KIT.chargedAttack.seconds)).toBe(60);
    expect(ARLECCHINO_KIT.chargedAttack.hits.map(({ hitmarkSeconds }) => toFrames(hitmarkSeconds))).toStrictEqual([37]);
    expect(ARLECCHINO_KIT.chargedAttackStamina).toBe(25);
  });

  test("her plunges land at gcsim's hitmarks, with the collision at 41 frames and their poise of 100 and 150", () => {
    expect.hasAssertions();

    expect(toFrames(ARLECCHINO_KIT.plungeCollision.hitmarkSeconds)).toBe(41);
    expect(
      ARLECCHINO_KIT.lowPlunge.hits.map(({ hitmarkSeconds, poiseDamage }) => ({
        frames: toFrames(hitmarkSeconds),
        poiseDamage,
      })),
    ).toStrictEqual([{ frames: 47, poiseDamage: 100 }]);
    expect(
      ARLECCHINO_KIT.highPlunge.hits.map(({ hitmarkSeconds, poiseDamage }) => ({
        frames: toFrames(hitmarkSeconds),
        poiseDamage,
      })),
    ).toStrictEqual([{ frames: 48, poiseDamage: 150 }]);
  });

  test("her skill is Spike at 17 frames and Cleave at 38, on a 30 second cooldown", () => {
    expect.hasAssertions();

    expect(toFrames(ARLECCHINO_KIT.elementalSkill.seconds)).toBe(77);
    expect(ARLECCHINO_KIT.elementalSkill.hits.map(({ hitmarkSeconds }) => toFrames(hitmarkSeconds))).toStrictEqual([
      17, 38,
    ]);
    expect(ARLECCHINO_KIT.elementalSkill.hits.map(({ talentMultiplier }) => talentMultiplier)).toStrictEqual([
      expect.closeTo(0.1484, 3),
      expect.closeTo(1.3356, 3),
    ]);
    expect(ARLECCHINO_KIT.skillCooldownSeconds).toBe(30);
  });

  test("her burst lands at 110 frames of 146, costs 60 energy and recharges in 15 seconds", () => {
    expect.hasAssertions();

    expect(toFrames(ARLECCHINO_KIT.elementalBurst.seconds)).toBe(146);
    expect(
      ARLECCHINO_KIT.elementalBurst.hits.map(({ hitmarkSeconds, talentMultiplier }) => ({
        frames: toFrames(hitmarkSeconds),
        talentMultiplier,
      })),
    ).toStrictEqual([{ frames: 110, talentMultiplier: expect.closeTo(3.704, 3) }]);
    expect(ARLECCHINO_KIT.burstEnergyCost).toBe(60);
    expect(ARLECCHINO_KIT.burstCooldownSeconds).toBe(15);
  });

  // Her utility passive, The Balemoon Alone May Know, has no ascension phase: it holds from the start, below every
  // Phase
  test("the utility passive, The Balemoon Alone May Know, holds from ascension 0, having no phase to reach", () => {
    expect.hasAssertions();

    const combatant = createArlecchinoCombatant(0);

    expect(
      getBuffedCombatant(combatant, [], createKitTestContext(combatant).party, new Map()).attributes.attributeTotalMap[
        Attribute.PyroDamageBonus
      ],
    ).toBe(0.4);
  });

  test("her burst resets her skill's cooldown 107 frames after it starts", () => {
    expect.hasAssertions();

    const combatant = createArlecchinoCombatant(0);
    const context = createKitTestContext(combatant);
    getPartyMember(context.party, ARLECCHINO_CHARACTER_ID).skillCooldownSeconds = 20;
    ARLECCHINO_KIT.elementalBurst.onStart?.(context);
    stepKitSeconds(context, toKitSeconds(106));

    expect(getPartyMember(context.party, ARLECCHINO_CHARACTER_ID).skillCooldownSeconds).toBe(20);

    stepKitSeconds(context, toKitSeconds(2));

    expect(getPartyMember(context.party, ARLECCHINO_CHARACTER_ID).skillCooldownSeconds).toBe(0);
  });
});

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

// The directive the cleave's final hit gives an enemy it strikes, from the striker's constellation and ascension
const readDirectiveStatus = (combatant: Combatant) =>
  ARLECCHINO_KIT.elementalSkill.hits[1]?.enemyStatus?.(combatant, combatant.attributes.maxHealth);

// An enemy the cleave has marked on the ground x metres along, which the burst's area reaches at zero
const createMarkedEnemy = (x: number, combatant: Combatant): Enemy => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  enemy.position = { x, z: 0 };
  enemy.statuses = [readDirectiveStatus(combatant)].filter((status) => status !== undefined);
  return enemy;
};

describe("blood-debt directives", () => {
  test("the cleave marks an enemy with a 30 second directive, at level 2 from constellation 2 on ascension 1", () => {
    expect.hasAssertions();

    const level1 = readDirectiveStatus(createArlecchinoCombatant(0));
    const belowAscension = readDirectiveStatus({ ...createArlecchinoCombatant(0), constellationCount: 2 });
    const level2 = readDirectiveStatus({ ...createArlecchinoCombatant(1), constellationCount: 2 });

    expect(level1?.secondsRemaining).toBe(30);
    expect(belowAscension?.id).toBe(level1?.id);
    expect(level2?.id).not.toBe(level1?.id);
  });

  test("the burst absorbs a directive in its area 22 frames on, and leaves one outside it", () => {
    expect.hasAssertions();

    const combatant = createArlecchinoCombatant(0);
    const inside = createMarkedEnemy(0, combatant);
    const outside = createMarkedEnemy(50, combatant);
    const context = createKitTestContext(combatant, {
      enemyMap: new Map([
        ["inside", inside],
        ["outside", outside],
      ]),
    });
    ARLECCHINO_KIT.elementalBurst.onStart?.(context);
    stepKitSeconds(context, toKitSeconds(21));

    expect(inside.statuses).toHaveLength(1);

    stepKitSeconds(context, toKitSeconds(1));

    expect([inside.statuses, outside.statuses]).toStrictEqual([[], [expect.anything()]]);
  });

  test("from constellation 4, an absorb gives 15 Energy and cuts 2 seconds from the burst's cooldown, once every 10 seconds", () => {
    expect.hasAssertions();

    const combatant = { ...createArlecchinoCombatant(0), constellationCount: 4 };
    const context = createKitTestContext(combatant, {
      enemyMap: new Map([
        ["first", createMarkedEnemy(0, combatant)],
        ["second", createMarkedEnemy(0, combatant)],
      ]),
    });
    const member = getPartyMember(context.party, ARLECCHINO_CHARACTER_ID);
    member.burstCooldownSeconds = 10;
    ARLECCHINO_KIT.elementalBurst.onStart?.(context);
    stepKitSeconds(context, toKitSeconds(22));

    expect([member.energy, member.burstCooldownSeconds]).toStrictEqual([15, 8]);
  });

  test("from constellation 2 on ascension 1, a level 2 absorb queues Balemoon Bloodfire once every 10 seconds, and a level 1 one queues none", () => {
    expect.hasAssertions();

    const level2Combatant = { ...createArlecchinoCombatant(1), constellationCount: 2 };
    const level2Context = createKitTestContext(level2Combatant, {
      enemyMap: new Map([
        ["first", createMarkedEnemy(0, level2Combatant)],
        ["second", createMarkedEnemy(0, level2Combatant)],
      ]),
    });
    ARLECCHINO_KIT.elementalBurst.onStart?.(level2Context);
    stepKitSeconds(level2Context, toKitSeconds(22));
    const level1Combatant = createArlecchinoCombatant(0);
    const level1Context = createKitTestContext(level1Combatant, {
      enemyMap: new Map([["marked", createMarkedEnemy(0, level1Combatant)]]),
    });
    ARLECCHINO_KIT.elementalBurst.onStart?.(level1Context);
    stepKitSeconds(level1Context, toKitSeconds(22));

    expect([
      level2Context.strikes.map(({ hit }) => [hit.element, hit.talentMultiplier]),
      level1Context.strikes,
    ]).toStrictEqual([[[Element.Pyro, 9]], []]);
  });
});

describe("constellation 6's added damage", () => {
  test("adds 7 times her ATK times her Bond of Life share to Balemoon Rising", () => {
    expect.hasAssertions();

    const party = createParty([ARLECCHINO_CHARACTER_ID]);
    getPartyMember(party, ARLECCHINO_CHARACTER_ID).bondOfLifeShare = 0.5;
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    expect(
      ARLECCHINO_KIT.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(createConstellationCombatant(6), AttackTag.ElementalBurst),
        enemy,
        party,
        [],
        new Map(),
      ),
    ).toBeCloseTo(3500);
  });

  test("adds nothing below constellation 6 or to a normal attack", () => {
    expect.hasAssertions();

    const party = createParty([ARLECCHINO_CHARACTER_ID]);
    getPartyMember(party, ARLECCHINO_CHARACTER_ID).bondOfLifeShare = 0.5;
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    expect(
      ARLECCHINO_KIT.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(createConstellationCombatant(5), AttackTag.ElementalBurst),
        enemy,
        party,
        [],
        new Map(),
      ),
    ).toBe(0);
    expect(
      ARLECCHINO_KIT.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(createConstellationCombatant(6), AttackTag.NormalAttack),
        enemy,
        party,
        [],
        new Map(),
      ),
    ).toBe(0);
  });
});
