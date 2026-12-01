import type { Enemy } from "#src/models/enemy/Enemy";
import type { GroundPoint } from "genshin-engine";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { selectDrawnEnemies } from "#src/services/enemy/selectDrawnEnemies";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
// An enemy standing the given distance along x from the character, under the id given
const createEnemyAt = (id: string, x: number) =>
  createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, id, position: { x, z: 0 } }, "");

describe(selectDrawnEnemies, () => {
  const CHARACTER_POINT = { x: 0, z: 0 };
  // The ids the draw takes, read from the first slots of its buffer
  const draw = (enemies: Enemy[], target: GroundPoint | undefined, capacity: number) => {
    const drawn: Enemy[] = [];
    const count = selectDrawnEnemies(enemies, target, capacity, drawn, []);
    return drawn.slice(0, count).map(({ id }) => id);
  };

  test("an enemy beside the character is drawn when more are loaded than the draw holds", () => {
    expect.hasAssertions();

    const enemies = [createEnemyAt("far", 10), createEnemyAt("beside", 1), createEnemyAt("farther", 12)];

    expect(draw(enemies, CHARACTER_POINT, 2)).toStrictEqual(["beside", "far"]);
  });

  test("a farther enemy is not drawn once the draw is full", () => {
    expect.hasAssertions();

    const enemies = [createEnemyAt("near", 1), createEnemyAt("middle", 2), createEnemyAt("farthest", 5)];

    expect(draw(enemies, CHARACTER_POINT, 2)).toStrictEqual(["near", "middle"]);
  });

  test("the draw holds the nearest enemies nearest first, whatever order the map holds them in", () => {
    expect.hasAssertions();

    const enemies = [7, 2, 9, 1, 4, 3, 8, 5, 6].map((x) => createEnemyAt(`x${x}`, x));

    expect(draw(enemies, CHARACTER_POINT, 4)).toStrictEqual(["x1", "x2", "x3", "x4"]);
  });

  test("with no character in the world, the map's order decides which enemies are drawn", () => {
    expect.hasAssertions();

    const enemies = [createEnemyAt("first", 10), createEnemyAt("second", 1)];

    expect(draw(enemies, undefined, 1)).toStrictEqual(["first"]);
  });
});
