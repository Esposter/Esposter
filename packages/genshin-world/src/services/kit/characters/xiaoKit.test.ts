import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHit } from "#src/models/kit/KitHit";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createXiaoKitBehaviour, XIAO_CHARACTER_ID } from "#src/services/kit/characters/xiaoKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { endKitSwapEffects } from "#src/services/kit/effects/endKitSwapEffects";
import { getKitInfusion } from "#src/services/kit/effects/getKitInfusion";
import { infuseKitHit } from "#src/services/kit/effects/infuseKitHit";
import { stepKitTestEffects } from "#src/services/kit/effects/stepKitTestEffects.test";
import { stepKitTestEffectsForSeconds } from "#src/services/kit/effects/stepKitTestEffectsForSeconds.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createDeployedCombatant } from "#src/services/party/createDeployedCombatant.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

const XIAO_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, XIAO_CHARACTER_ID);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createXiaoCombatant = (ascension: number): Combatant =>
  createKitCombatant(XIAO_CHARACTER_ID, XIAO_KIT, {
    ascension,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    level: 90,
  });

describe(createXiaoKitBehaviour, () => {
  test("reads each talent multiplier from its proud skill groups, to the wiki's two decimal places", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createXiaoCombatant(0));
    XIAO_KIT.elementalSkill.onStart?.(context);
    const dashStrikes = stepKitTestEffectsForSeconds(0.2, context);
    XIAO_KIT.elementalBurst.onStart?.(context);
    const multipliers = [
      ...XIAO_KIT.normalAttacks.flatMap((action) => action.hits.map(({ talentMultiplier }) => talentMultiplier)),
      takeOne(XIAO_KIT.chargedAttack.hits).talentMultiplier,
      XIAO_KIT.plungeCollision.talentMultiplier,
      takeOne(XIAO_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(XIAO_KIT.highPlunge.hits).talentMultiplier,
      ...dashStrikes.map(({ hit }) => hit.talentMultiplier),
      getKitInfusion(context.kitEffectState.effects, XIAO_CHARACTER_ID)?.damageBonus,
    ];
    const expectedMultipliers = [
      0.2754, 0.2754, 0.5694, 0.6855, 0.3766, 0.3766, 0.7154, 0.9583, 1.2109, 0.8183, 1.6363, 2.0439, 2.528, 0.5845,
    ];

    expect(multipliers).toHaveLength(expectedMultipliers.length);

    for (const [index, expectedMultiplier] of expectedMultipliers.entries())
      expect(multipliers[index]).toBeCloseTo(expectedMultiplier, 2);
  });

  test.each([
    [0, undefined],
    [1, 0.25],
  ])(
    "at Ascension %i, Bane of All Evil drains 3% of Xiao's HP each second and raises his Anemo DMG Bonus to %s",
    (ascension, tamerOfDemonsBonus) => {
      expect.hasAssertions();

      const context = createKitTestContext(createXiaoCombatant(ascension));
      XIAO_KIT.elementalBurst.onStart?.(context);
      // Tamer of Demons gives its last 5% at 12 seconds, and the burst stands until 57 frames past 15
      stepKitTestEffectsForSeconds(13, context);
      const buff = context.kitEffectState.effects.find(
        (effect): effect is KitBuff => effect.kind === KitEffectKind.Buff,
      );
      stepKitTestEffectsForSeconds(3, context);

      expect(buff?.amount).toBe(tamerOfDemonsBonus);
      expect(getPartyMember(context.party, XIAO_CHARACTER_ID).healthShare).toBeCloseTo(0.97 ** 14, 10);
      expect(context.kitEffectState.effects).toStrictEqual([]);
    },
  );

  test("leaving the field ends Bane of All Evil with its drain and Tamer of Demons' bonus", () => {
    expect.hasAssertions();

    const combatant = createXiaoCombatant(1);
    const party = createParty([XIAO_CHARACTER_ID, TRAVELER_CHARACTER_ID]);
    const travelerCombatant: Combatant = { ...combatant, characterId: TRAVELER_CHARACTER_ID, kit: TRAVELER_KIT };
    const context = createKitTestContext(combatant, { party });
    XIAO_KIT.elementalBurst.onStart?.(context);
    // Xiao's HP drains at 1.95 and 2.95 seconds, and he leaves the field before the third
    stepKitTestEffectsForSeconds(3, context);
    // The swap ends what Xiao's leaving ends, as stepActiveKit does on a swap
    endKitSwapEffects(context.kitEffectState.effects, XIAO_CHARACTER_ID);
    stepKitTestEffectsForSeconds(13, { ...context, activeCombatant: travelerCombatant });

    expect(getPartyMember(party, XIAO_CHARACTER_ID).healthShare).toBeCloseTo(0.97 ** 2, 10);
    expect(context.kitEffectState.effects).toStrictEqual([]);
  });

  test("a field effect continues while its character stays on the field", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createXiaoCombatant(1));
    XIAO_KIT.elementalBurst.onStart?.(context);
    stepKitTestEffectsForSeconds(1, context);

    expect(context.kitEffectState.effects.some((effect) => effect.kind === KitEffectKind.Infusion)).toBe(true);
  });

  test.each([
    [0, [0, 0, 0, 0, 0]],
    [4, [0, 1, 2, 3, 0]],
  ])(
    "at Ascension %i, four dashes a second apart and one 9 seconds after the last carry %j stacks of Heaven Fall's 15%",
    (ascension, stackCounts) => {
      expect.hasAssertions();

      const context = createKitTestContext(createXiaoCombatant(ascension));
      const waitSeconds = [1, 1, 1, 9, 1];
      const damageBonuses = waitSeconds.flatMap((seconds) => {
        XIAO_KIT.elementalSkill.onStart?.(context);
        return stepKitTestEffects(seconds, context).map(({ hit }) => hit.damageBonus);
      });

      expect(damageBonuses).toStrictEqual(stackCounts.map((stacks) => (stacks === 0 ? undefined : 0.15 * stacks)));
    },
  );

  test("a Constellation 1 switch adds one Lemniscatic Wind Cycling charge", () => {
    expect.hasAssertions();

    expect(XIAO_KIT.getSkillChargeBonus?.({ ...createXiaoCombatant(0), constellationCount: 1 })).toBe(1);
  });

  test("constellation 2 gives Xiao Energy Recharge while he is off the field", () => {
    expect.hasAssertions();

    const combatant = { ...createXiaoCombatant(0), constellationCount: 2 };

    expect(
      XIAO_KIT.getPassiveBonuses?.(combatant, 1, [createDeployedCombatant(combatant, { isOnField: false })], []),
    ).toStrictEqual([{ amount: 0.25, attribute: Attribute.EnergyRecharge }]);
    expect(
      XIAO_KIT.getPassiveBonuses?.(combatant, 1, [createDeployedCombatant(combatant, { isOnField: true })], []),
    ).toStrictEqual([]);
  });

  test("a Constellation 0 switch adds no Lemniscatic Wind Cycling charge", () => {
    expect.hasAssertions();

    expect(XIAO_KIT.getSkillChargeBonus?.({ ...createXiaoCombatant(0), constellationCount: 0 })).toBe(0);
  });

  test("a Constellation 4 switch gives Xiao a 100% DEF Bonus while his HP is under half", () => {
    expect.hasAssertions();

    const combatant = { ...createXiaoCombatant(0), constellationCount: 4 };

    expect(XIAO_KIT.getPassiveBonuses?.(combatant, 0.4, [], [])).toStrictEqual([
      { amount: 1, attribute: Attribute.DefensePercent },
    ]);
  });

  test("a Constellation 3 switch, or Xiao at half HP, gives no DEF Bonus", () => {
    expect.hasAssertions();

    const combatant = { ...createXiaoCombatant(0), constellationCount: 3 };

    expect([
      XIAO_KIT.getPassiveBonuses?.(combatant, 0.4, [], []),
      XIAO_KIT.getPassiveBonuses?.({ ...combatant, constellationCount: 4 }, 0.5, [], []),
    ]).toStrictEqual([[], []]);
  });
});

describe("constellation 6", () => {
  // Xiao at Constellation 6 under Bane of All Evil, with the hits a plunge deals and the landing that starts each one
  const setUpPlunges = () => {
    const combatant = { ...createXiaoCombatant(0), constellationCount: 6 };
    const party = createParty([XIAO_CHARACTER_ID, TRAVELER_CHARACTER_ID]);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, {
      characterIdCombatantMap: new Map([[combatant.characterId, combatant]]),
      kitEffectState,
      party,
    });
    XIAO_KIT.elementalBurst.onStart?.(context);
    const strike = (enemy: Enemy, hit: KitHit): void =>
      XIAO_KIT.onKitEvent?.(
        {
          attackTag: AttackTag.PlungingAttack,
          enemy,
          hit,
          isCritical: false,
          isDefeated: false,
          kind: KitEventKind.DamageTaken,
          striker: combatant,
        },
        context,
        combatant,
      );
    const plungeHit = (enemy: Enemy): void => strike(enemy, takeOne(XIAO_KIT.lowPlunge.hits));
    // A collision under the infusion, as the strike lands it: the infusion copies the hit, not the kit's own record
    const infuseCollision = (enemy: Enemy): void => {
      const infusion = getKitInfusion(kitEffectState.effects, XIAO_CHARACTER_ID);
      assert.exists(infusion);
      strike(enemy, infuseKitHit(XIAO_KIT.plungeCollision, infusion));
    };
    const land = (): void =>
      XIAO_KIT.onKitEvent?.({ characterId: XIAO_CHARACTER_ID, kind: KitEventKind.PlungeStarted }, context, combatant);
    const setSkillCooldown = (seconds: number): void => {
      getPartyMember(party, XIAO_CHARACTER_ID).skillCooldownSeconds = seconds;
    };
    const readSkillCooldown = (): number => getPartyMember(party, XIAO_CHARACTER_ID).skillCooldownSeconds;
    return { context, infuseCollision, land, plungeHit, readSkillCooldown, setSkillCooldown, strike };
  };

  test("The second plunge hit resets the skill's cooldown", () => {
    expect.hasAssertions();

    const { plungeHit, readSkillCooldown, setSkillCooldown } = setUpPlunges();
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    setSkillCooldown(5);
    plungeHit(enemy);
    const afterFirstHit = readSkillCooldown();
    plungeHit(enemy);
    const afterSecondHit = readSkillCooldown();

    expect([afterFirstHit, afterSecondHit]).toStrictEqual([5, 0]);
  });

  test("Plunge hits in the 1.2 seconds after a reset count for nothing", () => {
    expect.hasAssertions();

    const { context, plungeHit, readSkillCooldown, setSkillCooldown } = setUpPlunges();
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    plungeHit(enemy);
    plungeHit(enemy);
    setSkillCooldown(5);
    // Just under the 1.2 seconds the gate holds, then just past them
    stepKitTestEffectsForSeconds(1.18, context);
    plungeHit(enemy);
    plungeHit(enemy);
    const withinGate = readSkillCooldown();
    stepKitTestEffectsForSeconds(0.04, context);
    plungeHit(enemy);
    plungeHit(enemy);
    const afterGate = readSkillCooldown();

    expect([withinGate, afterGate]).toStrictEqual([5, 0]);
  });

  test("Hits from separate plunges do not add up", () => {
    expect.hasAssertions();

    const { land, plungeHit, readSkillCooldown, setSkillCooldown } = setUpPlunges();
    const firstEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const secondEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    setSkillCooldown(5);
    land();
    plungeHit(firstEnemy);
    const afterFirstPlunge = readSkillCooldown();
    land();
    plungeHit(secondEnemy);
    const afterSecondPlunge = readSkillCooldown();

    expect([afterFirstPlunge, afterSecondPlunge]).toStrictEqual([5, 5]);
  });

  test("A collision during a fall does not count", () => {
    expect.hasAssertions();

    const { infuseCollision, land, plungeHit, readSkillCooldown, setSkillCooldown } = setUpPlunges();
    const firstEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const secondEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    setSkillCooldown(5);
    infuseCollision(firstEnemy);
    infuseCollision(secondEnemy);
    const afterCollisions = readSkillCooldown();
    land();
    plungeHit(firstEnemy);
    const afterPlunge = readSkillCooldown();

    expect([afterCollisions, afterPlunge]).toStrictEqual([5, 5]);
  });
});
