import type { Combatant } from "#src/models/kit/Combatant";
import type { DeployedCombatant } from "#src/models/kit/DeployedCombatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitInfusion } from "#src/models/kit/KitInfusion";
import type { KitStatus } from "#src/models/kit/KitStatus";
import type { KitSummon } from "#src/models/kit/KitSummon";
import type { GroundPoint } from "genshin-engine";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { CONSTELLATION_4_STATUS_ID, SHRAPNEL_STATUS_ID } from "#src/services/kit/characters/navia/constants";
import {
  ARKHE_ICD_STATUS_ID,
  BURST_SHRAPNEL_ICD_STATUS_ID,
  createNaviaKitBehaviour,
  NAVIA_CHARACTER_ID,
} from "#src/services/kit/characters/naviaKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createDeployedCombatant } from "#src/services/party/createDeployedCombatant.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const NAVIA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, NAVIA_CHARACTER_ID);
const createNaviaCombatant = (constellationCount = 0): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: NAVIA_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: NAVIA_KIT,
  level: 90,
  weaponType: WeaponType.Claymore,
});
const createNaviaTeamMember = (element: Element): DeployedCombatant =>
  createDeployedCombatant({ ...createNaviaCombatant(), element }, { isOnField: false });

const getStatus = (kitEffectState: KitEffectState, id: string): KitStatus | undefined =>
  kitEffectState.effects.find(
    (effect): effect is KitStatus => effect.kind === KitEffectKind.Status && effect.id === id,
  );
// An internal cooldown runs out as its seconds do, which a test stands in for by ending it
const endCooldown = (kitEffectState: KitEffectState, id: string): void => {
  const status = getStatus(kitEffectState, id);
  if (status) status.secondsRemaining = 0;
};
const countSummons = (kitEffectState: KitEffectState): number =>
  kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Summon).length;
const readShrapnel = (kitEffectState: KitEffectState): number =>
  getStatus(kitEffectState, SHRAPNEL_STATUS_ID)?.stacks ?? 0;

const getBlastHit = (): KitHit => takeOne(NAVIA_KIT.elementalBurst.hits);
const getCannonSummon = (kitEffectState: KitEffectState): KitSummon =>
  takeOne(kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon));

// The Geo RES cut a burst hit applies to an enemy, from a constellation count
const shredAt = (constellationCount: number) => {
  const combatant = createNaviaCombatant(constellationCount);
  return getBlastHit().enemyStatus?.(combatant, combatant.attributes.maxHealth);
};

// The effects an action's start adds to the team's, given the team's effects it starts on
const startAction = (action: KitAction, kitEffectState: KitEffectState, combatant = createNaviaCombatant()): void =>
  action.onStart?.(createKitTestContext(combatant, { kitEffectState }));

// The summons a shot left, in the order they were cast: the blade first, then any cannon shot the blade fired
const readSummons = (kitEffectState: KitEffectState): KitSummon[] =>
  kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon);

// The infusions Rosula Shardshot's press leaves on Navia at the ascension
const castShotInfusions = (ascension: number): KitInfusion[] => {
  const kitEffectState: KitEffectState = { effects: [] };
  startAction(NAVIA_KIT.elementalSkill, kitEffectState, { ...createNaviaCombatant(), ascension });
  return kitEffectState.effects.filter((effect): effect is KitInfusion => effect.kind === KitEffectKind.Infusion);
};

describe(createNaviaKitBehaviour, () => {
  // The Crystal Shrapnel a shot leaves after five cannon hits, from a constellation count
  const shrapnelAfterShot = (constellationCount: number): number =>
    readShrapnel(pressAfterShrapnel(constellationCount, 5));

  // Strikes the given number of blasts, each gaining a Crystal Shrapnel with its burst cooldown ended after it
  const gainShrapnel = (kitEffectState: KitEffectState, combatant: Combatant, shrapnelStacks: number): void => {
    for (let strike = 0; strike < shrapnelStacks; strike++) {
      strikeHit(getBlastHit(), kitEffectState, combatant);
      endCooldown(kitEffectState, BURST_SHRAPNEL_ICD_STATUS_ID);
    }
  };

  // The state after a press that follows the shrapnel the given cannon hits gain, from a constellation count
  const pressAfterShrapnel = (constellationCount: number, shrapnelStacks: number): KitEffectState => {
    const combatant = createNaviaCombatant(constellationCount);
    const kitEffectState: KitEffectState = { effects: [] };
    gainShrapnel(kitEffectState, combatant, shrapnelStacks);
    startAction(NAVIA_KIT.elementalSkill, kitEffectState, combatant);
    return kitEffectState;
  };

  // The CRIT Rate a press's blade carries after the shrapnel the press consumes, from a constellation count
  const readBladeCriticalRateBonus = (constellationCount: number, shrapnelStacks: number): number | undefined =>
    takeOne(takeOne(readSummons(pressAfterShrapnel(constellationCount, shrapnelStacks))).hits).criticalRateBonus;

  // A hit landing on one enemy from the team's effects
  const strikeHit = (hit: KitHit, kitEffectState: KitEffectState, combatant = createNaviaCombatant()): void =>
    hit.onStrike?.(
      createKitTestContext(combatant, { kitEffectState }),
      { body: kitBody, combatant, hit },
      createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    );

  const kitBody = createKitBody({ x: 0, z: 0 });

  // The team's Energy and burst cooldown after a press that spends the shrapnel the given cannon hits gain
  const readAfterPress = (constellationCount: number, shrapnelStacks: number) => {
    const combatant = createNaviaCombatant(constellationCount);
    const kitEffectState: KitEffectState = { effects: [] };
    const party = createParty([NAVIA_CHARACTER_ID]);
    getPartyMember(party, NAVIA_CHARACTER_ID).burstCooldownSeconds = 10;
    gainShrapnel(kitEffectState, combatant, shrapnelStacks);
    NAVIA_KIT.elementalSkill.onStart?.(createKitTestContext(combatant, { kitEffectState, party }));
    const { burstCooldownSeconds, energy } = getPartyMember(party, NAVIA_CHARACTER_ID);
    return { burstCooldownSeconds, energy };
  };

  test("reads her strikes', charged attack's, plunges', and burst's multipliers from her proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...NAVIA_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      ...NAVIA_KIT.chargedAttack.hits.map(({ talentMultiplier }) => talentMultiplier),
      NAVIA_KIT.plungeCollision.talentMultiplier,
      ...NAVIA_KIT.lowPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...NAVIA_KIT.highPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...NAVIA_KIT.elementalBurst.hits.map(({ talentMultiplier }) => talentMultiplier),
    ];

    expect(multipliers).toStrictEqual([
      0.93519, 0.865065, 0.348859, 0.348859, 0.348859, 1.334316, 0.62522, 1.1309, 0.745878, 1.49144, 1.862889, 0.752,
    ]);
  });

  test("her skill and burst cool for nine and fifteen seconds, her burst costs 60 energy, and her skill holds two charges", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: NAVIA_KIT.burstCooldownSeconds,
      burstEnergyCost: NAVIA_KIT.burstEnergyCost,
      elementalSkillCharges: NAVIA_KIT.elementalSkillCharges,
      skillCooldownSeconds: NAVIA_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      elementalSkillCharges: 2,
      skillCooldownSeconds: 9,
    });
  });

  test("cannon fire support's shots land at gcsim's spacing, every 42 frames and every third 48, from 163 frames", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    startAction(NAVIA_KIT.elementalBurst, kitEffectState);

    expect(
      getCannonSummon(kitEffectState)
        .hits.slice(0, 5)
        .map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60)),
    ).toStrictEqual([163, 205, 253, 295, 337]);
  });

  test("a cannon hit gains a crystal shrapnel, and holds six at most", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const blastHit = getBlastHit();
    const stacks: number[] = [];
    for (let strike = 0; strike < 7; strike++) {
      strikeHit(blastHit, kitEffectState);
      stacks.push(readShrapnel(kitEffectState));
      endCooldown(kitEffectState, BURST_SHRAPNEL_ICD_STATUS_ID);
    }

    expect(stacks).toStrictEqual([1, 2, 3, 4, 5, 6, 6]);
  });

  test("a cannon hit that gains a crystal shrapnel starts its 2.4 second cooldown", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    strikeHit(getBlastHit(), kitEffectState);

    expect(getStatus(kitEffectState, BURST_SHRAPNEL_ICD_STATUS_ID)).toStrictEqual({
      characterId: NAVIA_CHARACTER_ID,
      id: BURST_SHRAPNEL_ICD_STATUS_ID,
      kind: KitEffectKind.Status,
      secondsRemaining: 2.4,
    });
  });

  test("rosula shardshot spends the crystal shrapnel it has, and constellation 6 keeps the stacks past three", () => {
    expect.hasAssertions();
    expect({ base: shrapnelAfterShot(0), constellation6: shrapnelAfterShot(6) }).toStrictEqual({
      base: 0,
      constellation6: 2,
    });
  });

  test("surging blade lands 75 frames into a press, and its cooldown keeps a second blade out until it ends", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    startAction(NAVIA_KIT.elementalSkill, kitEffectState);
    const blade = takeOne(
      kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon),
    );
    startAction(NAVIA_KIT.elementalSkill, kitEffectState);
    const bladeCount = countSummons(kitEffectState);
    endCooldown(kitEffectState, ARKHE_ICD_STATUS_ID);
    startAction(NAVIA_KIT.elementalSkill, kitEffectState);

    expect({
      bladeCount,
      bladeCountAfterCooldown: countSummons(kitEffectState),
      bladeFrames: Math.round(takeOne(blade.hits).hitmarkSeconds * 60),
    }).toStrictEqual({ bladeCount: 1, bladeCountAfterCooldown: 2, bladeFrames: 75 });
  });

  test("constellation 2 gives a press's blade 12% CRIT Rate for each shrapnel the press consumes, up to 36%, and nothing before it", () => {
    expect.hasAssertions();
    expect({
      base: readBladeCriticalRateBonus(0, 2),
      constellation2One: readBladeCriticalRateBonus(2, 1),
      constellation2Six: readBladeCriticalRateBonus(2, 6),
      constellation2Two: readBladeCriticalRateBonus(2, 2),
    }).toStrictEqual({ base: undefined, constellation2One: 0.12, constellation2Six: 0.36, constellation2Two: 0.24 });
  });

  test("constellation 2's blade fires one cannon shot at the first enemy it strikes, and a second strike in the same use fires none", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    // The summon count after the blade strikes the enemy twice, and the position of the cannon shot it fired
    const readStrikes = (constellationCount: number): { count: number; shotPosition?: GroundPoint | undefined } => {
      const combatant = createNaviaCombatant(constellationCount);
      const kitEffectState = pressAfterShrapnel(constellationCount, 0);
      const blade = takeOne(takeOne(readSummons(kitEffectState)).hits);
      const context = createKitTestContext(combatant, { kitEffectState });
      blade.onStrike?.(context, { body: kitBody, combatant, hit: blade }, enemy);
      blade.onStrike?.(context, { body: kitBody, combatant, hit: blade }, enemy);
      const summons = readSummons(kitEffectState);
      return {
        count: summons.length,
        shotPosition: summons.length > 1 ? takeOne(summons.slice(1)).body.position : undefined,
      };
    };

    expect({ base: readStrikes(0), constellation2: readStrikes(2) }).toStrictEqual({
      base: { count: 1, shotPosition: undefined },
      constellation2: { count: 2, shotPosition: enemy.position },
    });
  });

  test("constellation 2's cannon shot lands at most 1.2 metres from the enemy it struck, at the bearing and distance its random source draws", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    // The bearing is drawn first, then the distance: a bearing of 0 and a distance of the full 1.2 metres
    const draws = [0, 1];
    const combatant = createNaviaCombatant(2);
    const kitEffectState = pressAfterShrapnel(2, 0);
    const blade = takeOne(takeOne(readSummons(kitEffectState)).hits);
    const context = createKitTestContext(combatant, { kitEffectState, random: () => draws.shift() ?? 0 });
    blade.onStrike?.(context, { body: kitBody, combatant, hit: blade }, enemy);

    expect(takeOne(readSummons(kitEffectState).slice(1)).body.position).toStrictEqual({
      x: enemy.position.x,
      z: enemy.position.z + 1.2,
    });
  });

  test("constellation 4 cuts geo RES by 20% for eight seconds on what a burst hits, and nothing before it", () => {
    expect.hasAssertions();
    expect({ base: shredAt(0), constellation4: shredAt(4) }).toStrictEqual({
      base: undefined,
      constellation4: {
        damageTakenBonus: 0,
        id: CONSTELLATION_4_STATUS_ID,
        resistanceReduction: { Rock: 0.2 },
        secondsRemaining: 8,
      },
    });
  });

  test("constellation 1 gives Navia 3 Energy and cuts her burst cooldown a second for each shrapnel a press spends, up to three", () => {
    expect.hasAssertions();
    expect({
      constellation0: readAfterPress(0, 2),
      constellation1Five: readAfterPress(1, 5),
      constellation1Two: readAfterPress(1, 2),
    }).toStrictEqual({
      constellation0: { burstCooldownSeconds: 10, energy: 0 },
      constellation1Five: { burstCooldownSeconds: 7, energy: 9 },
      constellation1Two: { burstCooldownSeconds: 8, energy: 6 },
    });
  });
});

describe("undisclosed Distribution Channels", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(castShotInfusions(1)).toStrictEqual([
      {
        characterId: NAVIA_CHARACTER_ID,
        damageBonus: 0.4,
        element: Element.Geo,
        kind: KitEffectKind.Infusion,
        secondsRemaining: 4,
      },
    ]);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(castShotInfusions(0)).toStrictEqual([]);
  });

  test("the Ascension 4 ATK raises Navia 20% for each Pyro, Electro, Cryo or Hydro member, two at most", () => {
    expect.hasAssertions();

    const navia = { ...createNaviaCombatant(), ascension: 4 };
    const bonusesOf = (elements: Element[]) =>
      NAVIA_KIT.getPassiveBonuses?.(
        navia,
        1,
        elements.map((element) => createNaviaTeamMember(element)),
        [],
      );

    expect(bonusesOf([Element.Pyro, Element.Anemo])).toStrictEqual([
      { amount: 0.2, attribute: Attribute.AttackPercent },
    ]);
    expect(bonusesOf([Element.Pyro, Element.Electro, Element.Cryo, Element.Hydro])).toStrictEqual([
      { amount: 0.4, attribute: Attribute.AttackPercent },
    ]);
    expect(bonusesOf([Element.Anemo, Element.Geo])).toStrictEqual([]);
    expect(
      NAVIA_KIT.getPassiveBonuses?.(createNaviaCombatant(), 1, [createNaviaTeamMember(Element.Pyro)], []),
    ).toStrictEqual([]);
  });
});
