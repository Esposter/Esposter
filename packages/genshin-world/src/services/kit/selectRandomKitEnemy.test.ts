import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { selectRandomKitEnemy } from "#src/services/kit/selectRandomKitEnemy";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(selectRandomKitEnemy, () => {
  const CENTRE = { x: 0, z: 0 };

  test("picks the one enemy within the radius, whatever the random source draws", () => {
    expect.hasAssertions();

    const nearEnemy = createKitEnemy(enemyTables, { x: 0, z: -1 });

    expect(selectRandomKitEnemy(CENTRE, 2, [createKitEnemy(enemyTables, { x: 0, z: -4 }), nearEnemy], () => 0.99)).toBe(
      nearEnemy,
    );
  });

  test("picks among the enemies within the radius by the random source", () => {
    expect.hasAssertions();

    const firstEnemy = createKitEnemy(enemyTables, { x: 0, z: -1 });
    const secondEnemy = createKitEnemy(enemyTables, { x: 1, z: 0 });
    const enemies = [firstEnemy, secondEnemy];

    expect(selectRandomKitEnemy(CENTRE, 2, enemies, () => 0)).toBe(firstEnemy);
    expect(selectRandomKitEnemy(CENTRE, 2, enemies, () => 0.99)).toBe(secondEnemy);
  });

  test("never picks a dead enemy", () => {
    expect.hasAssertions();

    const livingEnemy = createKitEnemy(enemyTables, { x: 0, z: -1 });
    const deadEnemy = { ...createKitEnemy(enemyTables, { x: 0, z: -1 }), state: EnemyState.Dead };

    expect(selectRandomKitEnemy(CENTRE, 2, [deadEnemy, livingEnemy], () => 0)).toBe(livingEnemy);
  });

  test("picks none when no living enemy is within the radius", () => {
    expect.hasAssertions();

    expect(selectRandomKitEnemy(CENTRE, 2, [createKitEnemy(enemyTables, { x: 0, z: -4 })], () => 0)).toBeUndefined();
  });
});
