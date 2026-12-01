import type { KitBody } from "#src/models/kit/KitBody";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { STRIKE_TARGETING_AREA } from "#src/services/kit/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { selectAttackTarget } from "#src/services/kit/selectAttackTarget";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(selectAttackTarget, () => {
  const BODY: KitBody = createKitBody({ x: 0, z: 0 });

  test("turns to the nearer enemy ahead over a farther one", () => {
    expect.hasAssertions();

    const nearEnemy = createKitEnemy(enemyTables, { x: 0, z: -1 });

    expect(
      selectAttackTarget(STRIKE_TARGETING_AREA, BODY, [createKitEnemy(enemyTables, { x: 0, z: -4 }), nearEnemy]),
    ).toBe(nearEnemy);
  });

  test("never picks a dead enemy", () => {
    expect.hasAssertions();

    const livingEnemy = createKitEnemy(enemyTables, { x: 0, z: -4 });
    const deadEnemy = { ...createKitEnemy(enemyTables, { x: 0, z: -1 }), state: EnemyState.Dead };

    expect(selectAttackTarget(STRIKE_TARGETING_AREA, BODY, [deadEnemy, livingEnemy])).toBe(livingEnemy);
  });

  test("picks none when no enemy is within the zone", () => {
    expect.hasAssertions();

    expect(
      selectAttackTarget(STRIKE_TARGETING_AREA, BODY, [createKitEnemy(enemyTables, { x: 0, z: -10 })]),
    ).toBeUndefined();
  });
});
