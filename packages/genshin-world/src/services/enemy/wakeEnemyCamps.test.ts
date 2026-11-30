import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { setEnemyState } from "#src/services/enemy/setEnemyState";
import { wakeEnemyCamps } from "#src/services/enemy/wakeEnemyCamps";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(wakeEnemyCamps, () => {
  test("alerts the idle members of a camp with an engaged ENEMY_CAMP_MEMBER, and no other camp's", () => {
    expect.hasAssertions();

    const engagedEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const campMate = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const otherCampEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, " ");
    setEnemyState(engagedEnemy, EnemyState.Chase);
    wakeEnemyCamps(
      new Map([engagedEnemy, campMate, otherCampEnemy].map((enemy, index) => [String(index), enemy])),
      new Set(),
    );

    expect([engagedEnemy.state, campMate.state, otherCampEnemy.state]).toStrictEqual([
      EnemyState.Chase,
      EnemyState.Alert,
      EnemyState.Idle,
    ]);
  });

  test("alerts each camp's idle members on that camp's engaged member, and leaves an enemy already awake as it is", () => {
    expect.hasAssertions();

    const engagedFirstCamp = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const idleFirstCamp = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const engagedSecondCamp = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, " ");
    const idleSecondCamp = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, " ");
    const returningSecondCamp = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, " ");
    setEnemyState(engagedFirstCamp, EnemyState.Chase);
    setEnemyState(engagedSecondCamp, EnemyState.Windup);
    setEnemyState(returningSecondCamp, EnemyState.Return);
    wakeEnemyCamps(
      new Map(
        [engagedFirstCamp, idleFirstCamp, engagedSecondCamp, idleSecondCamp, returningSecondCamp].map(
          (enemy, index) => [String(index), enemy],
        ),
      ),
      new Set(),
    );

    expect([
      engagedFirstCamp.state,
      idleFirstCamp.state,
      engagedSecondCamp.state,
      idleSecondCamp.state,
      returningSecondCamp.state,
    ]).toStrictEqual([EnemyState.Chase, EnemyState.Alert, EnemyState.Windup, EnemyState.Alert, EnemyState.Return]);
  });
});
