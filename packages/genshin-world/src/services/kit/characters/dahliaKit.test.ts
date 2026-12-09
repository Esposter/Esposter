import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitEvent } from "#src/models/kit/KitEvent";
import type { KitField } from "#src/models/kit/KitField";
import type { KitShield } from "#src/models/kit/KitShield";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createDahliaKitBehaviour, DAHLIA_CHARACTER_ID } from "#src/services/kit/characters/dahliaKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const DAHLIA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, DAHLIA_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createDahliaCombatant = (constellationCount = 0): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseDefense, value: 1000 }]),
  characterId: DAHLIA_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: DAHLIA_KIT,
  level: 90,
  weaponType: WeaponType.Sword,
});

// Radiant Psalter's burst started, returning the field its task is held in
const startRadiantPsalterBurst = (context: KitContext) => {
  DAHLIA_KIT.elementalBurst.onStart?.(context);
  return takeOne(
    context.kitEffectState.effects.filter((effect): effect is KitField => effect.kind === KitEffectKind.Field),
  );
};
// The shield Radiant Psalter places once its task runs, read off the field its task is held in
const castRadiantPsalterShield = (constellationCount: number): KitShield => {
  const combatant = createDahliaCombatant(constellationCount);
  const kitEffectState: KitEffectState = { effects: [] };
  const context = createKitTestContext(combatant, { kitEffectState });
  startRadiantPsalterBurst(context).onTick(context, 0);
  return takeOne(kitEffectState.effects.filter((effect): effect is KitShield => effect.kind === KitEffectKind.Shield));
};

describe(createDahliaKitBehaviour, () => {
  test("an active constellation's switch changes its character's kit", () => {
    expect.hasAssertions();

    expect(castRadiantPsalterShield(4).secondsRemaining).toBe(15);
  });

  test("an inactive constellation changes nothing", () => {
    expect.hasAssertions();

    expect(castRadiantPsalterShield(3).secondsRemaining).toBe(12);
  });

  test("reads each talent multiplier from her proud skill groups, to four decimal places", () => {
    expect.hasAssertions();

    const multipliers = [
      ...DAHLIA_KIT.normalAttacks.map((action) => takeOne(action.hits).talentMultiplier),
      ...DAHLIA_KIT.chargedAttack.hits.map((hit) => hit.talentMultiplier),
      DAHLIA_KIT.plungeCollision.talentMultiplier,
      takeOne(DAHLIA_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(DAHLIA_KIT.highPlunge.hits).talentMultiplier,
      takeOne(DAHLIA_KIT.elementalSkill.hits).talentMultiplier,
      takeOne(DAHLIA_KIT.elementalBurst.hits).talentMultiplier,
    ];
    const expectedMultipliers = [0.4355, 0.401, 0.2374, 0.6566, 0.3988, 0.5507, 0.6393, 1.2784, 1.5968, 2.328, 4.064];

    expect(multipliers).toStrictEqual(
      expectedMultipliers.map((expectedMultiplier) => expect.closeTo(expectedMultiplier, 4)),
    );
  });

  test("reads her stamina, her cooldowns and her burst's energy cost from her proud skill groups", () => {
    expect.hasAssertions();
    expect([
      DAHLIA_KIT.chargedAttackStamina,
      DAHLIA_KIT.skillCooldownSeconds,
      DAHLIA_KIT.burstCooldownSeconds,
      DAHLIA_KIT.burstEnergyCost,
    ]).toStrictEqual([20, 9, 15, 60]);
  });

  test("lands her strikes at their hitmarks, her charged attack at 10 frames, her skill's tap at 27 and hold at 28, and her burst at 30", () => {
    expect.hasAssertions();
    expect({
      burstHitmarkFrames: DAHLIA_KIT.elementalBurst.hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60)),
      chargedAttackHitmarkFrames: DAHLIA_KIT.chargedAttack.hits.map(({ hitmarkSeconds }) =>
        Math.round(hitmarkSeconds * 60),
      ),
      normalAttackHitmarkFrames: DAHLIA_KIT.normalAttacks.map(({ hits }) =>
        Math.round(takeOne(hits).hitmarkSeconds * 60),
      ),
      skillHitmarkFrames: DAHLIA_KIT.elementalSkill.hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60)),
      skillHoldHitmarkFrames: takeOne(DAHLIA_KIT.elementalSkillHolds ?? []).action.hits.map(({ hitmarkSeconds }) =>
        Math.round(hitmarkSeconds * 60),
      ),
    }).toStrictEqual({
      burstHitmarkFrames: [30],
      chargedAttackHitmarkFrames: [10, 10],
      normalAttackHitmarkFrames: [15, 13, 14, 21],
      skillHitmarkFrames: [27],
      skillHoldHitmarkFrames: [28],
    });
  });

  test("her burst places a shield 31 frames in, priced by her Max HP and the table's flat HP, for the seconds its Favonian Favor holds", () => {
    expect.hasAssertions();

    const combatant = createDahliaCombatant();
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });
    const field = startRadiantPsalterBurst(context);

    expect(field.nextTickSeconds).toBeCloseTo(31 / 60);

    field.onTick(context, 0);
    const shield = takeOne(
      kitEffectState.effects.filter((effect): effect is KitShield => effect.kind === KitEffectKind.Shield),
    );

    expect(shield.health).toBeCloseTo(0.0336 * combatant.attributes.maxHealth + 323.5577);
    expect(shield.secondsRemaining).toBe(12);
  });
});

// Radiant Psalter's burst, its task run so that Favonian Favor holds from its first step
const startFavonianFavor = (constellationCount: number) => {
  const combatant = createDahliaCombatant(constellationCount);
  const party = createParty([DAHLIA_CHARACTER_ID]);
  const kitEffectState: KitEffectState = { effects: [] };
  const context = createKitTestContext(combatant, { kitEffectState, party });
  startRadiantPsalterBurst(context).onTick(context, 0);
  return { combatant, context, party };
};

const readEnergy = (party: ReturnType<typeof createParty>): number => getPartyMember(party, DAHLIA_CHARACTER_ID).energy;

describe("benison stacks", () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

  // An enemy hit the striker lands with the attack tag given
  const createEnemyHit = (striker: Combatant, attackTag: AttackTag = AttackTag.NormalAttack): KitEvent => ({
    attackTag,
    element: Element.Hydro,
    enemy,
    kind: KitEventKind.EnemyHit,
    striker,
  });

  // A normal attack hit by the active member, then the three frames its hit has a cooldown for before the next one
  // Counts
  const landNormalAttackHit = (context: ReturnType<typeof createKitTestContext>, combatant: Combatant) => {
    DAHLIA_KIT.onKitEvent?.(createEnemyHit(combatant), context, combatant);
    stepKitSeconds(context, 0.05);
  };

  test("four normal attack hits by the active member during Favonian Favor gain a stack, which is 2.5 energy at constellation 1", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(1);
    for (let hit = 0; hit < 3; hit++) landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(0);

    landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(2.5);
  });

  test("hits landing within three frames of a counted hit count once", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(1);
    for (let hit = 0; hit < 4; hit++) DAHLIA_KIT.onKitEvent?.(createEnemyHit(combatant), context, combatant);
    stepKitSeconds(context, 0.05);
    for (let hit = 0; hit < 3; hit++) landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(2.5);
  });

  test("hits by another member, or hits that are not normal attacks, count for nothing", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(1);
    const otherMember: Combatant = { ...combatant, characterId: DAHLIA_CHARACTER_ID + 1 };
    for (let hit = 0; hit < 4; hit++) {
      DAHLIA_KIT.onKitEvent?.(createEnemyHit(otherMember), context, combatant);
      stepKitSeconds(context, 0.05);
    }
    for (let hit = 0; hit < 4; hit++) {
      DAHLIA_KIT.onKitEvent?.(createEnemyHit(combatant, AttackTag.ElementalSkill), context, combatant);
      stepKitSeconds(context, 0.05);
    }

    expect(readEnergy(party)).toBe(0);
  });

  test("hits before Favonian Favor count for nothing", () => {
    expect.hasAssertions();

    const combatant = createDahliaCombatant(1);
    const party = createParty([DAHLIA_CHARACTER_ID]);
    const context = createKitTestContext(combatant, { party });
    for (let hit = 0; hit < 4; hit++) landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(0);
  });

  test("one Favonian Favor takes at most four stacks", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(1);
    for (let hit = 0; hit < 20; hit++) landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(10);
  });

  test("below constellation 1, a stack gives no energy", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(0);
    for (let hit = 0; hit < 4; hit++) landNormalAttackHit(context, combatant);

    expect(readEnergy(party)).toBe(0);
  });
});

// The buffs a Favonian Favor's first step leaves on the team, at the constellation given
const readBuffsAfterStep = (constellationCount: number) => {
  const { combatant, context } = startFavonianFavor(constellationCount);
  DAHLIA_KIT.onStep?.(context, combatant, FIXED_STEP_SECONDS);
  return context.kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff);
};

describe("constellation 6", () => {
  test("the active member under Favonian Favor has its Normal Attack SPD raised 10% from constellation 6, and nothing below it", () => {
    expect.hasAssertions();

    expect([readBuffsAfterStep(5), readBuffsAfterStep(6)]).toStrictEqual([
      [],
      [
        {
          amount: 0.1,
          attribute: Attribute.NormalAttackSpeed,
          characterId: DAHLIA_CHARACTER_ID,
          kind: KitEffectKind.Buff,
          secondsRemaining: 0.1,
          source: "dahlia-constellation-6",
        },
      ],
    ]);
  });

  test("a fall of the active member under Favonian Favor is revived to all its HP, and a second fall is not for 15 minutes", () => {
    expect.hasAssertions();

    const { combatant, context, party } = startFavonianFavor(6);
    const member = getPartyMember(party, DAHLIA_CHARACTER_ID);
    const fall: KitEvent = {
      bondOfLifeShare: 0,
      characterId: DAHLIA_CHARACTER_ID,
      healthShare: -1,
      healthShareBefore: 1,
      isFall: true,
      isFallRefused: false,
      kind: KitEventKind.HealthChanged,
      overflowHealthShare: 0,
    };
    member.healthShare = 0;
    DAHLIA_KIT.onKitEvent?.(fall, context, combatant);
    const revivedHealthShare = member.healthShare;
    member.healthShare = 0;
    DAHLIA_KIT.onKitEvent?.(fall, context, combatant);

    expect([revivedHealthShare, member.healthShare]).toStrictEqual([1, 0]);
  });
});

// The shields in the kit's effects, and the ones still standing
const readShields = (context: KitContext): KitShield[] =>
  context.kitEffectState.effects.filter((effect): effect is KitShield => effect.kind === KitEffectKind.Shield);
const readLiveShields = (context: KitContext): KitShield[] =>
  readShields(context).filter((shield) => shield.secondsRemaining > 0);
// The field a regeneration is held in, read off its delay: the last one, since a later task is appended after any
// Earlier one
const readRegenerationField = (context: KitContext, seconds: number): KitField | undefined =>
  context.kitEffectState.effects.findLast(
    (effect): effect is KitField =>
      effect.kind === KitEffectKind.Field && Math.abs(effect.nextTickSeconds - seconds) < 1e-9,
  );

// Breaks her shield as a strike does: it is spent, and the kit hears the strike's ShieldAbsorbed with no health left
const breakShield = (context: KitContext, combatant: Combatant): void => {
  for (const shield of readShields(context)) {
    shield.health = 0;
    shield.secondsRemaining = 0;
  }
  const absorbed: KitEvent = {
    amount: 1,
    characterId: DAHLIA_CHARACTER_ID,
    health: 0,
    kind: KitEventKind.ShieldAbsorbed,
    struckCharacterId: DAHLIA_CHARACTER_ID,
  };
  DAHLIA_KIT.onKitEvent?.(absorbed, context, combatant);
};

describe("shield regeneration", () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const BROKEN_SHIELD_SECONDS = 26 / 60;
  const NO_SHIELD_SECONDS = 31 / 60;

  // A normal attack hit by the active member, past the three frames its hit has a cooldown for. The step comes before
  // The hit, so no task is stepped past the moment it is read
  const landNormalAttackHit = (context: KitContext, combatant: Combatant): void => {
    stepKitSeconds(context, 0.05);
    DAHLIA_KIT.onKitEvent?.(
      {
        attackTag: AttackTag.NormalAttack,
        element: Element.Hydro,
        enemy,
        kind: KitEventKind.EnemyHit,
        striker: combatant,
      },
      context,
      combatant,
    );
  };
  // The four hits that gain one Benison stack
  const gainBenisonStack = (context: KitContext, combatant: Combatant): void => {
    for (let hit = 0; hit < 4; hit++) landNormalAttackHit(context, combatant);
  };
  // The Shield Strength buff on the member after a shield is made from a stack, at the constellation given
  const readShieldStrengthBuff = (constellationCount: number): KitBuff | undefined => {
    const { combatant, context } = startFavonianFavor(constellationCount);
    gainBenisonStack(context, combatant);
    breakShield(context, combatant);
    readRegenerationField(context, BROKEN_SHIELD_SECONDS)?.onTick(context, 0);
    return context.kitEffectState.effects.find(
      (effect): effect is KitBuff =>
        effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.ShieldStrength,
    );
  };

  test("a broken shield is made again 26 frames on from a Benison stack, at the health the first was placed at", () => {
    expect.hasAssertions();

    const { combatant, context } = startFavonianFavor(0);
    const placedHealth = takeOne(readShields(context)).health;
    gainBenisonStack(context, combatant);
    breakShield(context, combatant);
    const field = readRegenerationField(context, BROKEN_SHIELD_SECONDS);

    expect(field).toBeDefined();

    field?.onTick(context, 0);

    expect(readLiveShields(context).map((shield) => shield.health)).toStrictEqual([placedHealth]);
  });

  test("a broken shield is not made again without a Benison stack to spend", () => {
    expect.hasAssertions();

    const { combatant, context } = startFavonianFavor(0);
    breakShield(context, combatant);

    expect(readRegenerationField(context, BROKEN_SHIELD_SECONDS)).toBeUndefined();
  });

  test("a stack gained with no shield up makes one 31 frames on, and the stack it makes is spent", () => {
    expect.hasAssertions();

    const { combatant, context } = startFavonianFavor(0);
    breakShield(context, combatant);
    gainBenisonStack(context, combatant);
    readRegenerationField(context, NO_SHIELD_SECONDS)?.onTick(context, 0);

    expect(readLiveShields(context)).toHaveLength(1);

    breakShield(context, combatant);

    expect(readRegenerationField(context, BROKEN_SHIELD_SECONDS)).toBeUndefined();
  });

  test("a regeneration that fires while a shield of hers is up makes none, and spends no stack", () => {
    expect.hasAssertions();

    const { combatant, context } = startFavonianFavor(0);
    gainBenisonStack(context, combatant);
    for (let hit = 0; hit < 3; hit++) landNormalAttackHit(context, combatant);
    breakShield(context, combatant);
    const brokenShieldRegeneration = readRegenerationField(context, BROKEN_SHIELD_SECONDS);
    landNormalAttackHit(context, combatant);
    const noShieldRegeneration = readRegenerationField(context, NO_SHIELD_SECONDS);

    expect(brokenShieldRegeneration).toBeDefined();
    expect(noShieldRegeneration).toBeDefined();

    brokenShieldRegeneration?.onTick(context, 0);
    noShieldRegeneration?.onTick(context, 0);

    expect(readLiveShields(context)).toHaveLength(1);
    expect(findKitStatus(context.kitEffectState.effects, DAHLIA_CHARACTER_ID, "dahlia-benison-available")?.stacks).toBe(
      1,
    );
  });

  test("from constellation 2, a shield made from a stack gives the member on the field 25% Shield Strength for 12 seconds", () => {
    expect.hasAssertions();

    const buff = readShieldStrengthBuff(2);

    expect(buff?.amount).toBe(0.25);

    expect(buff?.secondsRemaining).toBe(12);
  });

  test("below constellation 2, a shield made from a stack gives no Shield Strength", () => {
    expect.hasAssertions();

    expect(readShieldStrengthBuff(1)).toBeUndefined();
  });
});
