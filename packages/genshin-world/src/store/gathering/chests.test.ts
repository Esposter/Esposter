import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldTables } from "#src/models/world/WorldTables";

import { useWorldDoings } from "#src/composables/useWorldDoings";
import { GameDataKeys } from "#src/generated/gameDataKeys";
import { ChestKind } from "#src/models/chest/ChestKind";
import { chestPlaceSchema } from "#src/models/chest/ChestPlace";
import { ExplorationKind } from "#src/models/exploration/ExplorationKind";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { SeelieState } from "#src/models/puzzle/SeelieState";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { RegionId } from "#src/models/shared/RegionId";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { openChest } from "#src/services/chest/openChest";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";
import { computeExplorationProgress } from "#src/services/exploration/computeExplorationProgress";
import { computeExploredDoingIds } from "#src/services/exploration/computeExploredDoingIds";
import { ExplorationKindWeightMap } from "#src/services/exploration/ExplorationKindWeightMap";
import { placeExplorationDoings } from "#src/services/exploration/placeExplorationDoings";
import { SEELIE_CHEST_ID_PREFIX } from "#src/services/puzzle/constants";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { startTestWorldGround } from "#src/store/world/ground.fixture";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldReachStore } from "#src/store/world/reach";
import { getHostedAssetUrl } from "hosted-assets";
import { storeToRefs } from "pinia";
import { afterEach, describe, expect, test, vi } from "vitest";
import { shallowReactive } from "vue";

vi.mock(import("#src/services/chest/openChest"), { spy: true });

// Each region's record is served from the fetch the reader makes, so a record is read through its reader and its schema
const { urlRecordsMap } = vi.hoisted(() => ({ urlRecordsMap: new Map<string, unknown[]>() }));

vi.mock(import("#src/services/data/readGameDataObject"), async (importOriginal) => {
  const { readGameDataObject: readHostedObject } = await importOriginal();
  return {
    readGameDataObject: vi.fn<(url: string) => Promise<unknown>>((url) =>
      // A record the suite registers is served from the map, and any other hosted record is read as the shared
      // Fixtures read it when this suite loads, before any record is registered
      urlRecordsMap.has(url) ? Promise.resolve(urlRecordsMap.get(url)) : readHostedObject(url),
    ),
  };
});

type PuzzleOptions = Parameters<ReturnType<typeof useWorldPuzzlesStore>["start"]>[0] &
  Pick<WorldTables, "monumentPlaces" | "seelies" | "shrinePlaces" | "timeTrialPlaces">;

const createChests = ({ monumentPlaces, seelies, shrinePlaces, timeTrialPlaces, ...puzzleOptions }: PuzzleOptions) => {
  const worldSessionStore = startTestWorldSession({
    materialDataMap: new Map([
      [1, { id: 1, materialType: MaterialType.Exchange, nameTextId: "1", rank: 1, rarity: 1, stackLimit: 2 }],
    ]),
    monumentPlaces,
    nameText: { "1": "" },
    seelies,
    shrinePlaces,
    timeTrialPlaces,
    windriseData: { ...worldTables.windriseData, water: { level: -1 } },
  });
  startTestWorldGround();
  const worldReachStore = useWorldReachStore();
  worldReachStore.start(() => ({ x: 0, z: 0 }));
  const worldPuzzlesStore = useWorldPuzzlesStore();
  worldPuzzlesStore.start(puzzleOptions);
  const worldAdventureRankStore = useWorldAdventureRankStore();
  vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation(() => {});
  // The scene's region chest map, which the session hands in as a getter and each record enters as it arrives
  const regionChestMap = shallowReactive(new Map<RegionId, ChestPlace[]>());
  const worldChestsStore = useWorldChestsStore();
  worldChestsStore.start({ getRegionChestMap: () => regionChestMap, openedChestIds: new Set(), random: () => 0 });
  const { chestInteractables, openedChestIds } = storeToRefs(worldChestsStore);
  const { openChestById } = worldChestsStore;
  return { chestInteractables, openChestById, openedChestIds, regionChestMap, worldSessionStore };
};

describe(useWorldChestsStore, () => {
  afterEach(() => {
    urlRecordsMap.clear();
  });

  const SEELIE_ID = "a";
  const SEELIE_CHEST_ID = `${SEELIE_CHEST_ID_PREFIX}${SEELIE_ID}`;
  const LIYUE_REGION_ID = RegionId.Liyue;
  const LIYUE_CHEST_ID = "b";
  const gameDataBaseUrl = "a";
  const LIYUE_CHESTS_URL = getHostedAssetUrl(gameDataBaseUrl, getGameDataRecord(GameDataKeys.chests.liyue));
  const TIME_TRIAL_ID = "a";
  const puzzleOptions: PuzzleOptions = {
    getCharacterPosition: () => ({ x: 0, z: 0 }),
    monumentPlaces: [],
    savedSettledSeelieIds: new Set([SEELIE_ID]),
    savedSolvedPuzzleIds: new Set(),
    seelies: [
      {
        court: { x: 10, z: 0 },
        id: SEELIE_ID,
        progress: 0,
        start: { x: 0, z: 0 },
        state: SeelieState.Resting,
        unfollowedSeconds: 0,
      },
    ],
    shrinePlaces: [],
    timeTrialPlaces: [],
  };

  test("an unopened chest in another region is offered to open", async () => {
    expect.hasAssertions();

    urlRecordsMap.set(LIYUE_CHESTS_URL, [{ id: LIYUE_CHEST_ID, kind: ChestKind.Common, position: { x: 0, z: 0 } }]);
    const { chestInteractables, regionChestMap } = createChests({ ...puzzleOptions, seelies: [] });
    // Liyue's record is read once its region comes within reach, and the scene's region chest map holds it from then on
    // The store offers its chests from that map, with no copy of it kept beside it
    regionChestMap.set(
      LIYUE_REGION_ID,
      await readRegionPlaces(gameDataBaseUrl, GameDataKeys.chests.liyue, chestPlaceSchema),
    );

    expect(chestInteractables.value.map(({ id }) => id)).toStrictEqual([LIYUE_CHEST_ID]);
  });

  test("the world's start reads no chest record of a region outside reach", () => {
    expect.hasAssertions();

    urlRecordsMap.set(LIYUE_CHESTS_URL, [{ id: LIYUE_CHEST_ID, kind: ChestKind.Common, position: { x: 0, z: 0 } }]);
    createChests({ ...puzzleOptions, seelies: [] });

    expect(readGameDataObject).not.toHaveBeenCalledWith(LIYUE_CHESTS_URL);
  });

  test("a Seelie's chest is offered once it settles", () => {
    expect.hasAssertions();

    const { chestInteractables } = createChests(puzzleOptions);

    expect(chestInteractables.value.map(({ id }) => id)).toStrictEqual([SEELIE_CHEST_ID]);
  });

  test("a Seelie's chest is kept opened by its own id", () => {
    expect.hasAssertions();

    const { chestInteractables, openChestById, openedChestIds } = createChests(puzzleOptions);
    openChestById(SEELIE_CHEST_ID, () => 0);

    expect({ chestInteractables: chestInteractables.value, openedChestIds: [...openedChestIds.value] }).toStrictEqual({
      chestInteractables: [],
      openedChestIds: [SEELIE_CHEST_ID],
    });
  });

  test("a chest credits the accepted part of a stack after the bag receives it", () => {
    expect.hasAssertions();

    const { openChestById, worldSessionStore } = createChests(puzzleOptions);
    vi.mocked(openChest).mockReturnValueOnce({
      adventureExp: 0,
      bagDrops: [
        { count: 1, itemId: 1 },
        { count: 2, itemId: 1 },
      ],
      drops: [],
      openedChestIds: new Set([SEELIE_CHEST_ID]),
      wallet: worldSessionStore.wallet,
    });
    const collections: { event: QuestEvent; inBag?: number | undefined }[] = [];
    worldSessionStore.events.on("questEvent", (event) => {
      collections.push({ event, inBag: worldSessionStore.inventory.items[0]?.quantity });
    });
    openChestById(SEELIE_CHEST_ID, () => 0);

    expect(collections).toStrictEqual([
      { event: { kind: QuestObjectiveKind.Collect, quantity: 2, targetId: "1" }, inBag: 2 },
    ]);
  });

  test("a chest stays locked while a puzzle within its reach is unsolved", () => {
    expect.hasAssertions();

    // The settled Seelie's court chest stands within the lock reach of this unsolved time trial
    const { chestInteractables } = createChests({
      ...puzzleOptions,
      timeTrialPlaces: [{ id: TIME_TRIAL_ID, kind: PuzzleKind.TimeTrialChallenge, position: { x: 0, z: 0 } }],
    });

    expect(chestInteractables.value.map(({ id }) => id)).toStrictEqual([]);
  });

  // A made-up square of catalogue area around the origin, where the Liyue chest stands
  const AREA_ID = "b";
  const catalogue: Catalogue = {
    regions: [
      {
        areas: [
          {
            id: AREA_ID,
            layer: WorldLayer.Surface,
            name: "a",
            outline: [
              { x: -1, z: -1 },
              { x: 1, z: -1 },
              { x: 1, z: 1 },
              { x: -1, z: 1 },
            ],
            subareas: [],
            subregion: "",
            weathers: [],
          },
        ],
        id: LIYUE_REGION_ID,
        name: "a",
      },
    ],
  };
  const area: ExplorationArea = { areaId: AREA_ID, doings: [], reputationRatio: 0, total: 100 };
  // The area's progress, counted the way the world counts its doings: the chests placed and the ids recorded as opened
  const countAreaExploration = () => {
    const { placedDoings, recordedDoingIds } = useWorldDoings();

    return placeExplorationDoings([area], catalogue, placedDoings.value).map((placedArea) =>
      computeExplorationProgress(placedArea, computeExploredDoingIds(placedArea, [], recordedDoingIds.value)),
    );
  };

  test("an opened chest counts once toward its area's exploration", () => {
    expect.hasAssertions();

    const { openChestById, regionChestMap } = createChests({ ...puzzleOptions, seelies: [] });
    regionChestMap.set(LIYUE_REGION_ID, [{ id: LIYUE_CHEST_ID, kind: ChestKind.Common, position: { x: 0, z: 0 } }]);
    openChestById(LIYUE_CHEST_ID, () => 0);

    expect(countAreaExploration()).toStrictEqual([ExplorationKindWeightMap[ExplorationKind.Chest]]);
  });

  test("reopening a chest adds nothing to the count", () => {
    expect.hasAssertions();

    const { openChestById, regionChestMap } = createChests({ ...puzzleOptions, seelies: [] });
    regionChestMap.set(LIYUE_REGION_ID, [{ id: LIYUE_CHEST_ID, kind: ChestKind.Common, position: { x: 0, z: 0 } }]);
    openChestById(LIYUE_CHEST_ID, () => 0);
    const countAfterOpening = countAreaExploration();
    openChestById(LIYUE_CHEST_ID, () => 0);

    expect({ afterOpening: countAfterOpening, afterReopening: countAreaExploration() }).toStrictEqual({
      afterOpening: [ExplorationKindWeightMap[ExplorationKind.Chest]],
      afterReopening: [ExplorationKindWeightMap[ExplorationKind.Chest]],
    });
  });
});
