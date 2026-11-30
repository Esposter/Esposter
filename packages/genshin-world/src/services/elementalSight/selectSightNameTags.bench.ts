import type { Enemy } from "#src/models/enemy/Enemy";
import type { ElementalSight } from "#src/models/sight/ElementalSight";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { SIGHT_REACH, SIGHT_SPREAD_SPEED } from "#src/services/elementalSight/constants";
import { selectSightNameTags } from "#src/services/elementalSight/selectSightNameTags";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { PerspectiveCamera, Vector3 } from "three";
import { describe, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const getGroundHeight = () => 0;

describe(selectSightNameTags, () => {
  // The loaded world at a tenth of its enemy population and the whole of it
  const BENCH_ENEMY_COUNTS = [345, 3450];
  const BENCH_ROW_LENGTH = 100;
  // The sight is spread to its full reach, so the enemies at the origin's corner are the ones it reaches
  const elementalSight: ElementalSight = {
    isOn: true,
    origin: { x: 0, z: 0 },
    spreadSeconds: SIGHT_REACH / SIGHT_SPREAD_SPEED,
  };
  const camera = new PerspectiveCamera();
  const origin = new Vector3();
  const nameText = Object.fromEntries(
    Array.from(enemyTables.enemyKindMap.values(), ({ nameTextId }): [string, string] => [nameTextId, "Name"]),
  );
  // The population is spread over rows of a hundred metres, so the nearest enemies sit at the origin's corner
  const createEnemyMap = (count: number): Map<string, Enemy> =>
    new Map(
      Array.from({ length: count }, (_value, index): [string, Enemy] => [
        String(index),
        createEnemy(
          enemyTables,
          [],
          {
            ...ENEMY_CAMP_MEMBER,
            id: `${index}`,
            position: { x: index % BENCH_ROW_LENGTH, z: Math.floor(index / BENCH_ROW_LENGTH) },
          },
          "",
        ),
      ]),
    );

  test.for(BENCH_ENEMY_COUNTS)("%i enemies", async (count, { bench }) => {
    const enemyMap = createEnemyMap(count);
    await bench("select", () => {
      selectSightNameTags(
        elementalSight,
        enemyMap,
        enemyTables.enemyKindMap,
        nameText,
        camera,
        getGroundHeight,
        origin,
      );
    }).run(BENCHMARK_RUN_OPTIONS);
  });
});
