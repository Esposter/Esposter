import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitField } from "#src/models/kit/KitField";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitStance } from "#src/models/kit/KitStance";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { castKitAction } from "#src/services/kit/castKitAction.test";
import { NAMISEN_STATUS_ID } from "#src/services/kit/characters/ayato/constants";
import { AYATO_CHARACTER_ID, createAyatoKitBehaviour } from "#src/services/kit/characters/ayatoKit";
import { KUKI_CHARACTER_ID } from "#src/services/kit/characters/kukiKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const AYATO_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, AYATO_CHARACTER_ID);

// The stance Kamisato Art: Kyouka leaves on the team, and the Shunsuiken strike at an index of its string
const findStance = (kitEffectState: KitEffectState): KitStance | undefined =>
  kitEffectState.effects.find((effect): effect is KitStance => effect.kind === KitEffectKind.Stance);
const getShunsuikenHit = (kitEffectState: KitEffectState, index: number): KitHit =>
  takeOne(findStance(kitEffectState)?.combatant.kit.normalAttacks[index]?.hits ?? []);

// Ayato leaves the field, as Kuki comes on it
const leaveField = (context: KitContext, combatant: Combatant): void =>
  AYATO_KIT.onKitEvent?.(
    { characterId: KUKI_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: AYATO_CHARACTER_ID },
    context,
    combatant,
  );

describe(createAyatoKitBehaviour, () => {
  const stacksAfterStrikes = (constellationCount: number): number => {
    const combatant = createAyatoCombatant(0, constellationCount);
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    const context = createKitTestContext(combatant, { kitEffectState });
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    for (let strike = 0; strike < 6; strike++)
      shunsuikenHit.onStrike?.(context, { body: kitBody, combatant, hit: shunsuikenHit }, enemy);
    return readStacks(shunsuikenHit, combatant);
  };

  // The Namisen stacks a Shunsuiken strike's DMG reads, from its flat share of Max HP per stack
  const readStacks = (hit: KitHit, combatant: Combatant): number =>
    Math.round((hit.additiveBaseDamageBonus?.(combatant) ?? 0) / (MAX_HEALTH * NAMISEN_SHARE));

  const createAyatoCombatant = (ascension = 0, constellationCount = 0): Combatant => ({
    ascension,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: MAX_HEALTH }]),
    characterId: AYATO_CHARACTER_ID,
    constellationCount,
    elementalResonances: [],
    kit: AYATO_KIT,
    level: 90,
    weaponType: WeaponType.Sword,
  });

  const MAX_HEALTH = 10_000;
  const NAMISEN_SHARE = 0.005611;
  const kitBody = createKitBody({ x: 0, z: 0 });

  test("reads the strikes', charged attack's and plunges' multipliers from his proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...AYATO_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      takeOne(AYATO_KIT.chargedAttack.hits).talentMultiplier,
      AYATO_KIT.plungeCollision.talentMultiplier,
      takeOne(AYATO_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(AYATO_KIT.highPlunge.hits).talentMultiplier,
    ];

    expect(multipliers).toStrictEqual([
      0.449617, 0.471572, 0.586124, 0.294485, 0.294485, 0.756043, 1.295297, 0.639324, 1.278377, 1.596762,
    ]);
  });

  test("the charged attack costs 20 stamina, and his burst costs 80 energy and cools for 20 seconds", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: AYATO_KIT.burstCooldownSeconds,
      burstEnergyCost: AYATO_KIT.burstEnergyCost,
      chargedAttackStamina: AYATO_KIT.chargedAttackStamina,
      skillCooldownSeconds: AYATO_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 20,
      burstEnergyCost: 80,
      chargedAttackStamina: 20,
      skillCooldownSeconds: 12,
    });
  });

  test("kamisato Art: Kyouka's water illusion hits at its 35-frame delay, and Soukai Kanka lasts six seconds", () => {
    expect.hasAssertions();

    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, createAyatoCombatant());
    const illusionHit = takeOne(AYATO_KIT.elementalSkill.hits);

    expect({
      hitmarkFrames: Math.round(illusionHit.hitmarkSeconds * 60),
      multiplier: illusionHit.talentMultiplier,
      stanceSeconds: findStance(kitEffectState)?.secondsRemaining,
      strikes: findStance(kitEffectState)?.combatant.kit.normalAttacks.length,
    }).toStrictEqual({ hitmarkFrames: 35, multiplier: 1.0148, stanceSeconds: 6, strikes: 3 });
  });

  test("each Shunsuiken strike adds a Namisen stack, and its DMG reads the stacks at its Max HP's share", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant();
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const context = createKitTestContext(combatant, { kitEffectState });
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const stacks = [0, 1, 2].map(() => {
      const stacksBefore = readStacks(shunsuikenHit, combatant);
      shunsuikenHit.onStrike?.(context, { body: kitBody, combatant, hit: shunsuikenHit }, enemy);
      return stacksBefore;
    });

    expect(stacks).toStrictEqual([0, 1, 2]);
  });

  test("namisen stacks stop at four, or five from Constellation 2", () => {
    expect.hasAssertions();

    expect({ base: stacksAfterStrikes(0), constellation2: stacksAfterStrikes(2) }).toStrictEqual({
      base: 4,
      constellation2: 5,
    });
  });

  test("ascension 1 sets two stacks as Kyouka is cast and the most as its water illusion explodes", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant(1);
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    const explosion = kitEffectState.effects.find(
      (effect): effect is KitField => effect.kind === KitEffectKind.Field && effect.radius === Number.POSITIVE_INFINITY,
    );
    const castStacks = readStacks(shunsuikenHit, combatant);
    explosion?.onTick(createKitTestContext(combatant, { kitEffectState }), 0);

    expect({ castStacks, explosionStacks: readStacks(shunsuikenHit, combatant) }).toStrictEqual({
      castStacks: 2,
      explosionStacks: 4,
    });
  });

  test("constellation 6 sets off two extra Shunsuiken strikes of 450% on the first enemy struck once Kyouka is cast", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant(0, 6);
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    shunsuikenHit.onStrike?.(
      createKitTestContext(combatant, { kitEffectState }),
      { body: kitBody, combatant, hit: shunsuikenHit },
      createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    );
    const extraStrikes = kitEffectState.effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
    );

    expect(
      extraStrikes?.hits.map(({ hitmarkSeconds, talentMultiplier }) => [
        Math.round(hitmarkSeconds * 60),
        talentMultiplier,
      ]),
    ).toStrictEqual([
      [15, 4.5],
      [17, 4.5],
    ]);
  });

  test("constellation 6 sets its extra pair off once, on the first enemy struck, however many a step strikes", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant(0, 6);
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    const context = createKitTestContext(combatant, { kitEffectState });
    const strike = { body: kitBody, combatant, hit: shunsuikenHit };
    shunsuikenHit.onStrike?.(context, strike, createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""));
    shunsuikenHit.onStrike?.(context, strike, createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""));

    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Summon)).toHaveLength(1);
  });

  test("suiyuu's field follows the body and strikes from its first tick at 101 frames, every 30 frames", () => {
    expect.hasAssertions();

    const kitEffectState = castKitAction(AYATO_KIT.elementalBurst, createAyatoCombatant());
    const field = kitEffectState.effects.find((effect): effect is KitField => effect.kind === KitEffectKind.Field);
    field?.onTick(createKitTestContext(createAyatoCombatant(), { kitEffectState }), 0);
    const tickSummon = kitEffectState.effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
    );

    expect({
      hitmarkFrames: Math.round(takeOne(tickSummon?.hits ?? []).hitmarkSeconds * 60),
      isFollowing: field?.isFollowing,
      nextTickFrames: Math.round((field?.nextTickSeconds ?? 0) * 60),
      tickIntervalFrames: Math.round((field?.tickIntervalSeconds ?? 0) * 60),
    }).toStrictEqual({ hitmarkFrames: 38, isFollowing: true, nextTickFrames: 101, tickIntervalFrames: 30 });
  });

  test("leaving the field clears the Namisen stacks", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant();
    const kitEffectState = castKitAction(AYATO_KIT.elementalSkill, combatant);
    const context = createKitTestContext(combatant, { kitEffectState });
    const shunsuikenHit = getShunsuikenHit(kitEffectState, 0);
    shunsuikenHit.onStrike?.(
      context,
      { body: kitBody, combatant, hit: shunsuikenHit },
      createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    );
    leaveField(context, combatant);

    expect(kitEffectState.effects.find((effect) => effect.kind === KitEffectKind.Status)?.secondsRemaining).toBe(0);
  });

  test("the Ascension 4 passive, Kamisato Art: Michiyuku Hagetsu, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant(4);
    const context = createKitTestContext(combatant);
    leaveField(context, combatant);
    stepKitEffects(3, context);

    expect(getPartyMember(context.party, AYATO_CHARACTER_ID).energy).toBe(6);
  });

  test("the Ascension 4 passive, Kamisato Art: Michiyuku Hagetsu, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    const combatant = createAyatoCombatant(3);
    const context = createKitTestContext(combatant);
    leaveField(context, combatant);
    stepKitEffects(3, context);

    expect(getPartyMember(context.party, AYATO_CHARACTER_ID).energy).toBe(0);
  });
});

describe("constellations 2 and 4", () => {
  test("a Constellation 2 Ayato's Max HP rises 50% at three Namisen stacks, and not at two", () => {
    expect.hasAssertions();

    const combatant = createKitCombatant(AYATO_CHARACTER_ID, AYATO_KIT, { constellationCount: 2 });
    const readBonusesAt = (stacks: number) => {
      const kitEffectState: KitEffectState = { effects: [] };
      addKitStatus(kitEffectState, AYATO_CHARACTER_ID, { id: NAMISEN_STATUS_ID, secondsRemaining: 10, stacks });
      return AYATO_KIT.getPassiveBonuses?.(combatant, 1, [], kitEffectState.effects);
    };

    expect([readBonusesAt(3), readBonusesAt(2)]).toStrictEqual([
      [{ amount: 0.5, attribute: Attribute.HealthPercent }],
      [],
    ]);
  });

  test("a Constellation 4 Ayato's Suiyuu gives every party member 15% ATK SPD for 15 seconds", () => {
    expect.hasAssertions();

    const combatant = createKitCombatant(AYATO_CHARACTER_ID, AYATO_KIT, { constellationCount: 4 });
    const party = createParty([AYATO_CHARACTER_ID, KUKI_CHARACTER_ID]);
    const kitEffectState: KitEffectState = { effects: [] };
    AYATO_KIT.elementalBurst.onStart?.(createKitTestContext(combatant, { kitEffectState, party }));

    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff)).toStrictEqual(
      [AYATO_CHARACTER_ID, KUKI_CHARACTER_ID].map((characterId) => ({
        amount: 0.15,
        attribute: Attribute.NormalAttackSpeed,
        characterId,
        kind: KitEffectKind.Buff,
        secondsRemaining: 15,
      })),
    );
  });
});
