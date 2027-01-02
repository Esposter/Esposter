import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { useEnemySpawns } from "#src/composables/useEnemySpawns";
import { EnemyKindMovesLoaderMap } from "#src/generated/enemyKindMovesLoaderMap/EnemyKindMovesLoaderMap";
import { EnemyKindIds } from "#src/models/enemy/EnemyKindId";
import { RegionId } from "#src/models/shared/RegionId";
import { readAdventureRankTables } from "#src/services/adventureRank/readAdventureRankTables";
import { ENEMY_CAMP_REACH } from "#src/services/enemy/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldEnemyKindMovesStore } from "#src/store/encounters/enemyKindMoves";
import { useWorldFrameStore } from "#src/store/session/frame";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldReachStore } from "#src/store/world/reach";
import { takeOne } from "@esposter/shared";
import { createIdleInputState } from "genshin-engine";
import { afterEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

const adventureRankTables = await readAdventureRankTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(useEnemySpawns, () => {
  // A boss kind the published kinds hold, so its camp can spawn
  const BOSS_KIND_ID = takeOne(
    EnemyKindIds.filter(
      (enemyKindId) => EnemyKindMovesLoaderMap[enemyKindId] !== undefined && enemyTables.enemyKindMap.has(enemyKindId),
    ),
  );
  const BOSS_MEMBER = { ...ENEMY_CAMP_MEMBER, enemyKindId: BOSS_KIND_ID };
  const CAMP_ID = "id";
  const WORLD_LEVEL = 8;

  const createCamp = (members: EnemyCamp["members"]): EnemyCamp => ({ areaId: "areaId", id: CAMP_ID, members });

  // The camps spawn into an enemy map as an outcrop's fight does unless they are given as a region's
  const spawnCamps = (
    camps: EnemyCamp[],
    regionDataMap: Parameters<typeof useEnemySpawns>[0]["regionDataMap"] = new Map(),
  ) => {
    const enemyMap = new Map<string, Enemy>();
    useEnemySpawns({
      bossDefeatMap: new Map(),
      enemyMap,
      enemyRespawnMap: new Map(),
      enemyTables,
      getWorldNow: () => Temporal.Instant.fromEpochMilliseconds(0),
      lastTeleportAts: new Map(),
      onLoad: () => {},
      onRespawn: () => {},
      outcropCamps: camps,
      regionDataMap,
      trounceBlossoms: new Map(),
      worldLevel: WORLD_LEVEL,
      worldLevelRows: adventureRankTables.worldLevelRows,
    });
    return enemyMap;
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("the first screen loads no boss's moves: a camp of common enemies spawns with none requested", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const loadBossMoves = vi.spyOn(EnemyKindMovesLoaderMap, BOSS_KIND_ID);
    const enemyMap = spawnCamps([createCamp([ENEMY_CAMP_MEMBER])]);

    expect(enemyMap.size).toBe(1);
    expect(loadBossMoves).not.toHaveBeenCalled();
  });

  test("a camp with a boss waits for the boss's moves, which load once, and spawns with them", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldEnemyKindMovesStore = useWorldEnemyKindMovesStore();
    // The moves stay on their way until the test lets them arrive, so the camp is seen waiting
    const bossMoves: readonly BossMove[] = [];
    const bossMovesLoad = Promise.withResolvers<readonly BossMove[]>();
    const loadBossMoves = vi.spyOn(EnemyKindMovesLoaderMap, BOSS_KIND_ID).mockReturnValue(bossMovesLoad.promise);
    const enemyMap = spawnCamps([createCamp([BOSS_MEMBER])]);

    expect(loadBossMoves).toHaveBeenCalledExactlyOnceWith();
    expect(enemyMap.size).toBe(0);

    bossMovesLoad.resolve(bossMoves);
    await flushReads();

    expect(enemyMap.size).toBe(1);
    expect(worldEnemyKindMovesStore.enemyKindMovesMap[BOSS_KIND_ID]).toBe(bossMoves);
  });

  test("a region's camp stands only while the player is near it", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldFrameStore = useWorldFrameStore();
    const { stepFrame } = worldFrameStore;
    worldFrameStore.start(createIdleInputState, () => false);
    const worldReachStore = useWorldReachStore();
    const { start } = worldReachStore;
    const { x, z } = ENEMY_CAMP_MEMBER.position;
    const bodyPosition = { x: x + ENEMY_CAMP_REACH + 1, z };
    start(() => bodyPosition);
    const region = { ...createLoadedRegion(RegionId.Mondstadt), enemyCamps: [createCamp([ENEMY_CAMP_MEMBER])] };
    const enemyMap = spawnCamps([], new Map([[region.id, region]]));
    const walkTo = async (nextX: number) => {
      bodyPosition.x = nextX;
      stepFrame({ delta: 0, elapsed: 0 });
      await nextTick();
      return enemyMap.size;
    };
    const farCount = enemyMap.size;
    const nearCount = await walkTo(x);
    const leftCount = await walkTo(x + ENEMY_CAMP_REACH + 1);

    expect([farCount, nearCount, leftCount]).toStrictEqual([0, 1, 0]);
  });
});
