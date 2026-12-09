import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { DILUC_CHARACTER_ID } from "#src/services/kit/characters/dilucKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { strikeEnemy } from "#src/services/kit/strikeEnemy";
import { ENDURING_ROCK_DAMAGE_BONUS } from "#src/services/party/constants";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const DILUC_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, DILUC_CHARACTER_ID);

describe(getBuffedCombatant, () => {
  const CHARACTER_ID = 1;
  const OTHER_CHARACTER_ID = 2;
  const party = createParty([CHARACTER_ID]);
  // The level 90 Diluc on the field each test's combatant starts from, with the attributes and kit it sets
  const BASE_COMBATANT = {
    ascension: 0,
    characterId: CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: DILUC_KIT,
    level: 90,
  };

  test("adds a flat ATK buff to the attack and a damage bonus to its attribute, and ignores another character's buff", () => {
    expect.hasAssertions();

    const combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([{ attribute: Attribute.BaseAttack, value: 100 }]),
    };
    const effects: KitEffect[] = [
      {
        amount: 30,
        attribute: Attribute.Attack,
        characterId: CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
      },
      {
        amount: 0.2,
        attribute: Attribute.PyroDamageBonus,
        characterId: CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
      },
      {
        amount: 0.5,
        attribute: Attribute.PyroDamageBonus,
        characterId: OTHER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
      },
    ];
    const buffed = getBuffedCombatant(combatant, effects, party, new Map());

    expect(buffed.attributes.attack).toBe(combatant.attributes.attack + 30);
    expect(buffed.attributes.attributeTotalMap[Attribute.PyroDamageBonus]).toBeCloseTo(0.2);
    expect(getBuffedCombatant(combatant, [], party, new Map())).toBe(combatant);
  });

  test("raises the attack and defense its hits are priced from by a percentage buff on each", () => {
    expect.hasAssertions();

    const combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([
        { attribute: Attribute.BaseAttack, value: 100 },
        { attribute: Attribute.BaseDefense, value: 200 },
      ]),
    };
    const effects: KitEffect[] = [
      {
        amount: 0.5,
        attribute: Attribute.AttackPercent,
        characterId: CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
      },
      {
        amount: 0.25,
        attribute: Attribute.DefensePercent,
        characterId: CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
      },
    ];
    const buffed = getBuffedCombatant(combatant, effects, party, new Map());

    expect(buffed.attributes.attack).toBeCloseTo(150);
    expect(buffed.attributes.defense).toBeCloseTo(250);
  });

  test("a buff on Max HP raises the buffed combatant's max health, as a percentage of it does", () => {
    expect.hasAssertions();

    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 1000 }]),
    };
    const flatBuffed = getBuffedCombatant(
      combatant,
      [
        {
          amount: 500,
          attribute: Attribute.Health,
          characterId: CHARACTER_ID,
          kind: KitEffectKind.Buff,
          secondsRemaining: 1,
        },
      ],
      party,
      new Map(),
    );

    expect(flatBuffed.attributes.maxHealth).toBe(1500);

    const percentBuffed = getBuffedCombatant(
      combatant,
      [
        {
          amount: 0.5,
          attribute: Attribute.HealthPercent,
          characterId: CHARACTER_ID,
          kind: KitEffectKind.Buff,
          secondsRemaining: 1,
        },
      ],
      party,
      new Map(),
    );

    expect(percentBuffed.attributes.maxHealth).toBe(1500);
  });

  test("raises a Geo team's hits by 15% while a shield holds it, so a hit deals 1.15 times its damage", () => {
    expect.hasAssertions();

    const ENDURING_ROCK_HEALTH = 1e9;
    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([{ attribute: Attribute.Attack, value: 100 }]),
      elementalResonances: [Element.Geo],
    };
    const shield: KitEffect = {
      characterId: OTHER_CHARACTER_ID,
      health: 100,
      kind: KitEffectKind.Shield,
      secondsRemaining: 12,
    };
    const damageOf = (buffed: Combatant): number => {
      const enemy = {
        ...createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
        health: ENDURING_ROCK_HEALTH,
        maxHealth: ENDURING_ROCK_HEALTH,
      };
      const context = createKitTestContext(buffed, { enemyTables, random: () => 1 });
      strikeEnemy(enemy, DILUC_KIT.plungeCollision, buffed, context);
      return enemy.maxHealth - enemy.health;
    };

    const shielded = getBuffedCombatant(combatant, [shield], party, new Map());

    expect(shielded.attributes.attributeTotalMap[Attribute.GeoDamageBonus]).toBeCloseTo(ENDURING_ROCK_DAMAGE_BONUS);
    expect(damageOf(shielded) / damageOf(getBuffedCombatant(combatant, [], party, new Map()))).toBeCloseTo(
      1 + ENDURING_ROCK_DAMAGE_BONUS,
    );
  });

  test("hands a passive its character's HP as a share of its Max HP in the party", () => {
    expect.hasAssertions();

    const healthParty = createParty([CHARACTER_ID]);
    getPartyMember(healthParty, CHARACTER_ID).healthShare = 0.5;
    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([]),
      kit: {
        ...DILUC_KIT,
        getPassiveBonuses: (_combatant, healthShare) => [{ amount: healthShare, attribute: Attribute.CriticalRate }],
      },
    };

    expect(
      getBuffedCombatant(combatant, [], healthParty, new Map()).attributes.attributeTotalMap[Attribute.CriticalRate],
    ).toStrictEqual(combatant.attributes.attributeTotalMap[Attribute.CriticalRate] + 0.5);
  });

  test("hands a passive the deployed combatants on the team, so a bonus counts the members the team holds", () => {
    expect.hasAssertions();

    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([]),
      kit: {
        ...DILUC_KIT,
        getPassiveBonuses: (_combatant, _healthShare, deployedCombatants) => [
          { amount: 0.1 * deployedCombatants.length, attribute: Attribute.CriticalRate },
        ],
      },
    };
    const otherCombatant: Combatant = { ...combatant, characterId: OTHER_CHARACTER_ID };
    const characterIdCombatantMap = new Map([
      [CHARACTER_ID, combatant],
      [OTHER_CHARACTER_ID, otherCombatant],
    ]);

    expect(
      getBuffedCombatant(combatant, [], createParty([CHARACTER_ID, OTHER_CHARACTER_ID]), characterIdCombatantMap)
        .attributes.attributeTotalMap[Attribute.CriticalRate],
    ).toStrictEqual(combatant.attributes.attributeTotalMap[Attribute.CriticalRate] + 0.2);
  });

  test("a stat converted from Max HP reads the Max HP a buff on the combatant raised, not its base", () => {
    expect.hasAssertions();

    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 1000 }]),
      kit: {
        ...DILUC_KIT,
        getConversionBonuses: (buffed) => [{ amount: 0.1 * buffed.attributes.maxHealth, attribute: Attribute.Attack }],
      },
    };

    const buffed = getBuffedCombatant(
      combatant,
      [
        {
          amount: 500,
          attribute: Attribute.Health,
          characterId: CHARACTER_ID,
          kind: KitEffectKind.Buff,
          secondsRemaining: 1,
        },
      ],
      party,
      new Map(),
    );

    expect(buffed.attributes.attack).toBeCloseTo(150);
  });

  test("a conversion reads the attack from before the conversions, so one conversion's ATK is not in another's amount", () => {
    expect.hasAssertions();

    const combatant: Combatant = {
      ...BASE_COMBATANT,
      attributes: computeCharacterAttributes([
        { attribute: Attribute.BaseAttack, value: 100 },
        { attribute: Attribute.BaseHealth, value: 1000 },
      ]),
      kit: {
        ...DILUC_KIT,
        getConversionBonuses: (buffed) => [
          { amount: 0.5 * buffed.attributes.maxHealth, attribute: Attribute.Attack },
          { amount: 0.001 * buffed.attributes.attack, attribute: Attribute.CriticalRate },
        ],
      },
    };

    const buffed = getBuffedCombatant(
      combatant,
      [
        {
          amount: 50,
          attribute: Attribute.Attack,
          characterId: CHARACTER_ID,
          kind: KitEffectKind.Buff,
          secondsRemaining: 1,
        },
      ],
      party,
      new Map(),
    );

    expect(buffed.attributes.attributeTotalMap[Attribute.CriticalRate]).toBeCloseTo(0.15);
  });
});
