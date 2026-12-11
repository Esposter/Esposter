import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";

import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { computeCampLockSources } from "#src/services/enemy/computeCampLockSources";
import { getSpawnKey } from "#src/services/enemy/getSpawnKey";
import { describe, expect, test } from "vitest";

describe(computeCampLockSources, () => {
  const FIRST_POSITION = { x: 0, y: 0, z: 0 };
  const SECOND_POSITION = { x: 1, y: 0, z: 0 };
  const camp: EnemyCamp = {
    areaId: "areaId",
    id: "id",
    members: [
      { enemyKindId: EnemyKindId.HilichurlFighter, id: "", level: 1, patrol: [], position: FIRST_POSITION },
      { enemyKindId: EnemyKindId.HilichurlFighter, id: " ", level: 1, patrol: [], position: SECOND_POSITION },
    ],
  };

  test("a camp is done once every member is dead or not spawned, its lock points its members' spawns", () => {
    expect.hasAssertions();

    expect(
      computeCampLockSources([camp], new Map([[getSpawnKey("id", ""), { state: EnemyState.Dead }]])),
    ).toStrictEqual([{ isDone: true, positions: [FIRST_POSITION, SECOND_POSITION] }]);
  });

  test("a camp is not done while one of its members stands alive", () => {
    expect.hasAssertions();

    expect(
      computeCampLockSources(
        [camp],
        new Map([
          [getSpawnKey("id", ""), { state: EnemyState.Dead }],
          [getSpawnKey("id", " "), { state: EnemyState.Idle }],
        ]),
      ),
    ).toStrictEqual([{ isDone: false, positions: [FIRST_POSITION, SECOND_POSITION] }]);
  });
});
