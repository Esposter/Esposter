import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { createTestBoss } from "#src/services/bosses/createTestBoss.test";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { damageEnemy } from "#src/services/enemy/damageEnemy";
import { EnemyKindTraitsMap } from "#src/services/enemy/EnemyKindTraitsMap";
import { PoiseTypeSettingsMap } from "#src/services/enemy/PoiseTypeSettingsMap";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { setEnemyState } from "#src/services/enemy/setEnemyState";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(damageEnemy, () => {
  const { energyDrops, poiseType } = EnemyKindTraitsMap[ENEMY_CAMP_MEMBER.enemyKindId];
  const { endurance, length, resetSeconds } = PoiseTypeSettingsMap[poiseType];
  const noDamageHit = { damage: 0, poiseDamage: 0 };

  test("drops the energy of a threshold it falls past once, however often it is hit after", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const firstEnergy = damageEnemy(enemy, { damage: enemy.maxHealth / 2, poiseDamage: 0 });
    const secondEnergy = damageEnemy(enemy, noDamageHit);

    expect(firstEnergy).toStrictEqual(energyDrops.slice(0, 1));
    expect(secondEnergy).toStrictEqual([]);
  });

  test("a defeating hit drops every threshold left and kills", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const energy = damageEnemy(enemy, { damage: enemy.maxHealth, poiseDamage: 0 });

    expect(energy).toStrictEqual(energyDrops);
    expect(enemy).toStrictEqual({
      ...createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      droppedThresholdCount: energyDrops.length,
      health: 0,
      hitSeconds: 0,
      state: EnemyState.Dead,
    });
  });

  test("a hit that breaks its poise staggers it until the reset", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    setEnemyState(enemy, EnemyState.Windup);
    damageEnemy(enemy, { damage: 0, poiseDamage: length / endurance });

    expect(enemy).toStrictEqual({
      ...createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      hitSeconds: 0,
      poise: 0,
      poiseBrokenSeconds: resetSeconds,
      state: EnemyState.Stagger,
    });
  });

  test("a hit sets an idle enemy on its attacker", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    damageEnemy(enemy, noDamageHit);

    expect(enemy.state).toBe(EnemyState.Chase);
  });

  test("a shield takes a hit's damage before health, and breaking it staggers the enemy", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    enemy.shield = { health: 100, maxHealth: 100 };
    damageEnemy(enemy, { damage: 50, poiseDamage: 0 });

    expect(enemy.health).toBe(enemy.maxHealth);
    expect(enemy.shield).toStrictEqual({ health: 50, maxHealth: 100 });

    damageEnemy(enemy, { damage: 51, poiseDamage: 0 });

    expect(enemy.health).toBe(enemy.maxHealth - 1);
    expect(enemy.shield).toStrictEqual({ health: 0, maxHealth: 100 });
    expect(enemy.state).toBe(EnemyState.Stagger);
  });

  test("a hit that takes a boss to its Fury share enrages it, and one above that share does not", () => {
    expect.hasAssertions();

    const enemy = createTestBoss({
      enemyKindId: EnemyKindId.ThunderManifestation,
      health: 100,
      maxHealth: 100,
      traits: EnemyKindTraitsMap[EnemyKindId.ThunderManifestation],
    });
    damageEnemy(enemy, { damage: 24, poiseDamage: 0 });

    expect(enemy.isEnraged).toBe(false);

    damageEnemy(enemy, { damage: 1, poiseDamage: 0 });

    expect(enemy.isEnraged).toBe(true);
  });

  test("a returning enemy is immune", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    setEnemyState(enemy, EnemyState.Return);

    expect(damageEnemy(enemy, { damage: enemy.maxHealth, poiseDamage: 0 })).toStrictEqual([]);
    expect(enemy.health).toBe(enemy.maxHealth);
  });
});
