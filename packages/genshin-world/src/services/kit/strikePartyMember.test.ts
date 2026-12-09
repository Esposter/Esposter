import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AuraType } from "#src/models/combat/AuraType";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ELEMENTAL_SHIELD_ABSORPTION } from "#src/services/combat/shield/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { computeEnemyStrikeDamage } from "#src/services/kit/computeEnemyStrikeDamage";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { strikePartyMember } from "#src/services/kit/strikePartyMember";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(strikePartyMember, () => {
  const CHARACTER_ID = 1;
  const MAX_HEALTH = 1000;
  const DEFENSE = 100;
  const combatant: Combatant = {
    ascension: 0,
    attributes: computeCharacterAttributes([
      { attribute: Attribute.Health, value: MAX_HEALTH },
      { attribute: Attribute.Defense, value: DEFENSE },
    ]),
    characterId: CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: TRAVELER_KIT,
    level: 1,
  };
  const characterIdCombatantMap = new Map([[CHARACTER_ID, combatant]]);

  test("takes the share of the member's Max HP that an enemy's strike does through its defence", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);

    strikePartyMember(enemyTables, party, enemy, combatant, { effects: [] }, characterIdCombatantMap);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - damage / MAX_HEALTH);
  });

  test("a member's DMG Reduction lowers an enemy's strike on it, as its buffs leave it", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);
    const kitEffectState: KitEffectState = { effects: [] };
    buffKitMember(kitEffectState, CHARACTER_ID, {
      amount: 0.35,
      attribute: Attribute.DamageReduction,
      secondsRemaining: 10,
      source: "test",
    });

    strikePartyMember(enemyTables, party, enemy, combatant, kitEffectState, characterIdCombatantMap);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - (damage * (1 - 0.35)) / MAX_HEALTH);
  });

  test("a DMG Reduction past the whole leaves an enemy's strike no damage", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const kitEffectState: KitEffectState = { effects: [] };
    buffKitMember(kitEffectState, CHARACTER_ID, {
      amount: 1.2,
      attribute: Attribute.DamageReduction,
      secondsRemaining: 10,
      source: "test",
    });

    strikePartyMember(enemyTables, party, enemy, combatant, kitEffectState, characterIdCombatantMap);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBe(1);
  });

  test("a shield takes an enemy's strike first, and the damage past its health is what the member loses", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);
    const shieldHealth = damage / 2;
    const kitEffectState: KitEffectState = {
      effects: [{ characterId: CHARACTER_ID, health: shieldHealth, kind: KitEffectKind.Shield, secondsRemaining: 12 }],
    };

    strikePartyMember(enemyTables, party, enemy, combatant, kitEffectState, characterIdCombatantMap);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - (damage - shieldHealth) / MAX_HEALTH);
    expect(kitEffectState.effects).toStrictEqual([
      { characterId: CHARACTER_ID, health: 0, kind: KitEffectKind.Shield, secondsRemaining: 0 },
    ]);
  });

  test("an enemy kind with an elemental attack applies it to the struck member", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, enemyKindId: EnemyKindId.CryoAbyssMage }, "");

    strikePartyMember(enemyTables, party, enemy, combatant, { effects: [] }, characterIdCombatantMap);

    expect([...getPartyMember(party, CHARACTER_ID).elementalState.auraTypeAuraMap.keys()]).toStrictEqual([
      AuraType.Cryo,
    ]);
  });

  test("an elemental shield absorbs an enemy's strike of its own element 250% as effectively", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const createdEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const enemy = { ...createdEnemy, traits: { ...createdEnemy.traits, attackElement: Element.Cryo } };
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);
    const shieldHealth = damage / (2 * ELEMENTAL_SHIELD_ABSORPTION);
    const kitEffectState: KitEffectState = {
      effects: [
        {
          characterId: CHARACTER_ID,
          element: Element.Cryo,
          health: shieldHealth,
          kind: KitEffectKind.Shield,
          secondsRemaining: 12,
        },
      ],
    };

    strikePartyMember(enemyTables, party, enemy, combatant, kitEffectState, characterIdCombatantMap);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - damage / 2 / MAX_HEALTH);
  });

  test("reports to the shield's owner the damage the shield absorbed, the health it has left, and the member the strike was on", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);
    const kitEffectState: KitEffectState = {
      effects: [{ characterId: 2, health: damage * 3, kind: KitEffectKind.Shield, secondsRemaining: 12 }],
    };

    expect(
      strikePartyMember(enemyTables, party, enemy, combatant, kitEffectState, characterIdCombatantMap),
    ).toStrictEqual([
      {
        amount: damage,
        characterId: 2,
        health: damage * 2,
        kind: KitEventKind.ShieldAbsorbed,
        struckCharacterId: CHARACTER_ID,
      },
      { isShielded: true, kind: KitEventKind.PartyMemberStruck, striker: enemy, struckCharacterId: CHARACTER_ID },
    ]);
  });

  test("an enemy's strike on an unshielded member is told to the kits", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    expect(
      strikePartyMember(enemyTables, party, enemy, combatant, { effects: [] }, characterIdCombatantMap),
    ).toStrictEqual([
      { isShielded: false, kind: KitEventKind.PartyMemberStruck, striker: enemy, struckCharacterId: CHARACTER_ID },
    ]);
  });

  test("a strike a shield absorbs whole is told to the kits, the member losing no HP", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const damage = computeEnemyStrikeDamage(enemyTables, enemy, combatant);
    const kitEffectState: KitEffectState = {
      effects: [{ characterId: CHARACTER_ID, health: damage * 3, kind: KitEffectKind.Shield, secondsRemaining: 12 }],
    };

    const struckEvents = strikePartyMember(
      enemyTables,
      party,
      enemy,
      combatant,
      kitEffectState,
      characterIdCombatantMap,
    ).filter(({ kind }) => kind === KitEventKind.PartyMemberStruck);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBe(1);
    expect(struckEvents).toStrictEqual([
      { isShielded: true, kind: KitEventKind.PartyMemberStruck, striker: enemy, struckCharacterId: CHARACTER_ID },
    ]);
  });
});
