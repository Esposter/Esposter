import type { Catalogue } from "#src/models/world/Catalogue";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { RegionGround } from "#src/models/world/RegionGround";
import type { GroundPoint } from "genshin-engine";
import type { PerspectiveCamera } from "three";
import type { SceneClock } from "vue-threejs-headless";

import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { useRegionData } from "#src/composables/world/windrise/useRegionData";
import { GameDataKeys } from "#src/generated/gameDataKeys";
import { ChestKind } from "#src/models/chest/ChestKind";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { RegionId } from "#src/models/shared/RegionId";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { readRegionChestPlaces } from "#src/services/chest/readRegionChestPlaces";
import { readGameData } from "#src/services/data/readGameData";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";
import { flushReads } from "#src/services/shared/flushReads.test";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { stubSceneFrame } from "#src/services/shared/stubSceneFrame.test";
import { readLoadedRegion } from "#src/services/world/readLoadedRegion";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { Vector3 } from "three";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";
import { ref } from "vue";

const { camera, onBeforeRender } = vi.hoisted(() => ({
  camera: { value: { position: { x: 0, z: 0 } } },
  onBeforeRender: vi.fn<(callback: () => void) => void>(),
}));

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({
  ...(await importOriginal()),
  useSceneFrame: (callback: (clock: SceneClock) => void) => {
    stubSceneFrame(callback, onBeforeRender, () => camera.value as PerspectiveCamera);
  },
}));

vi.mock(import("#src/services/chest/readRegionChestPlaces"));
vi.mock(import("#src/services/data/readGameData"));
vi.mock(import("#src/services/data/readRegionPlaces"));
vi.mock(import("#src/services/world/readLoadedRegion"));
vi.mock(import("#src/services/world/selectLaidGroundKeys"));

// A square of a hundred metres centred on the point
const createSquare = (x: number, z: number): GroundPoint[] => [
  { x: x - 50, z: z - 50 },
  { x: x + 50, z: z - 50 },
  { x: x + 50, z: z + 50 },
  { x: x - 50, z: z + 50 },
];
const createArea = (id: string, outline: GroundPoint[]) => ({
  id,
  layer: WorldLayer.Surface,
  name: id,
  outline,
  subareas: [],
  subregion: "",
  weathers: [],
});

describe(useRegionData, () => {
  // No region's records are read, since the region's read is mocked
  const createRegionRecordWorker = vi.fn<() => Worker>();

  beforeEach(() => {
    camera.value = { position: { x: 0, z: 0 } };
    vi.mocked(selectLaidGroundKeys).mockReturnValue([]);
    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      Promise.resolve(createLoadedRegion(id)),
    );
  });

  // The regions are the lock's own, so each one's chest record is named by its key
  const NEAR_REGION_ID = RegionId.Mondstadt;
  const FAR_REGION_ID = RegionId.Liyue;
  const FAR_POSITION = { x: 10_050, z: 10_050 };
  const CHEST = { id: "id", kind: ChestKind.Common, position: { x: 10, z: 10 } };
  const PUZZLE_PLACE = { id: "id", kind: PuzzleKind.Seelie, position: { x: 10, z: 10 } };
  const MATERIAL_SOURCE = { id: "id", kind: { hasStandIn: true, itemId: 1 }, position: { x: 10, z: 10 } };
  const catalogue: Catalogue = {
    regions: [
      { areas: [createArea("id", createSquare(0, 0))], id: NEAR_REGION_ID, name: NEAR_REGION_ID },
      {
        areas: [createArea("id", createSquare(FAR_POSITION.x, FAR_POSITION.z))],
        id: FAR_REGION_ID,
        name: FAR_REGION_ID,
      },
    ],
  };

  test("a region's chest record is read once in reach and kept after", async () => {
    expect.hasAssertions();

    vi.mocked(readRegionChestPlaces).mockResolvedValue([CHEST]);
    const { regionChestMap } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      catalogue,
      ref(true),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect(readRegionChestPlaces).toHaveBeenCalledExactlyOnceWith("game-data", GameDataKeys.chests[NEAR_REGION_ID]);

    camera.value = { position: FAR_POSITION };
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi.mocked(readRegionChestPlaces).mock.calls,
      keys: [...regionChestMap.keys()],
      nearChests: regionChestMap.get(NEAR_REGION_ID),
    }).toStrictEqual({
      calls: [
        ["game-data", GameDataKeys.chests[NEAR_REGION_ID]],
        ["game-data", GameDataKeys.chests[FAR_REGION_ID]],
      ],
      keys: [NEAR_REGION_ID, FAR_REGION_ID],
      nearChests: [CHEST],
    });
  });

  test("a region's puzzle places are read by its key once in reach", async () => {
    expect.hasAssertions();

    vi.mocked(readRegionChestPlaces).mockResolvedValue([CHEST]);
    const puzzleKeys: string[] = Object.values(GameDataKeys.puzzles);
    vi.mocked(readRegionPlaces).mockImplementation((_gameDataBaseUrl, key) =>
      Promise.resolve(puzzleKeys.includes(key) ? [PUZZLE_PLACE] : []),
    );
    const { regionPuzzlePlaceMap } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      catalogue,
      ref(true),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi
        .mocked(readRegionPlaces)
        .mock.calls.filter(([, key]) => key.startsWith("puzzles/"))
        .map(([gameDataBaseUrl, key]) => [gameDataBaseUrl, key]),
      nearPlaces: regionPuzzlePlaceMap.get(NEAR_REGION_ID),
    }).toStrictEqual({ calls: [["game-data", GameDataKeys.puzzles[NEAR_REGION_ID]]], nearPlaces: [PUZZLE_PLACE] });
  });

  test("a region's material sources are read by its key once in reach", async () => {
    expect.hasAssertions();

    const materialSourceKeys: string[] = Object.values(GameDataKeys.materialSources);
    vi.mocked(readRegionPlaces).mockImplementation((_gameDataBaseUrl, key) =>
      Promise.resolve(materialSourceKeys.includes(key) ? [MATERIAL_SOURCE] : []),
    );
    const { regionMaterialSourceMap } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      catalogue,
      ref(true),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    camera.value = { position: FAR_POSITION };
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi
        .mocked(readRegionPlaces)
        .mock.calls.filter(([, key]) => key.startsWith("materialSources/"))
        .map(([gameDataBaseUrl, key]) => [gameDataBaseUrl, key]),
      keys: [...regionMaterialSourceMap.keys()],
      nearPlaces: regionMaterialSourceMap.get(NEAR_REGION_ID),
    }).toStrictEqual({
      calls: [
        ["game-data", GameDataKeys.materialSources[NEAR_REGION_ID]],
        ["game-data", GameDataKeys.materialSources[FAR_REGION_ID]],
      ],
      keys: [NEAR_REGION_ID, FAR_REGION_ID],
      nearPlaces: [MATERIAL_SOURCE],
    });
  });

  test("travel waits for the destination ground and reuses the pending read on return", async () => {
    expect.hasAssertions();

    const region = RegionId.Fontaine;
    const departure = "belleau-region";
    const destination = "beryl-region";
    const departureKey = GameDataKeys.ground[region][departure];
    const destinationKey = GameDataKeys.ground[region][destination];
    const areas = [
      createArea(departure, createSquare(0, 0)),
      createArea(destination, createSquare(FAR_POSITION.x, FAR_POSITION.z)),
    ];
    const departureRead = Promise.withResolvers<RegionGround>();
    const destinationRead = Promise.withResolvers<RegionGround>();
    vi.mocked(selectLaidGroundKeys).mockReturnValueOnce([departureKey, destinationKey]);
    vi.mocked(readGameData).mockImplementation((_url, key) => {
      if (key === departureKey) return departureRead.promise;
      if (key === destinationKey) return destinationRead.promise;
      return Promise.resolve(undefined);
    });
    const { isRegionDataSettled, laidRegionMap } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      { regions: [{ areas, id: region, name: region }] },
      ref(true),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();
    camera.value = { position: FAR_POSITION };
    renderFrame(onBeforeRender);
    await flushReads();

    expect(isRegionDataSettled.value).toBe(false);

    const ground = { base: 0, features: [], hills: [] };
    destinationRead.resolve(ground);
    await flushReads();

    expect(isRegionDataSettled.value).toBe(true);
    expect(laidRegionMap.value.get(region)?.grounds).toHaveLength(1);

    camera.value = { position: { x: 0, z: 0 } };
    renderFrame(onBeforeRender);

    expect(isRegionDataSettled.value).toBe(false);

    departureRead.resolve(ground);
    await flushReads();

    expect(isRegionDataSettled.value).toBe(true);
    expect(vi.mocked(readGameData).mock.calls.filter(([_url, key]) => key === departureKey)).toHaveLength(1);
  });

  test("a region's grounds in reach are laid together, one that fails left out and read again by the next check", async () => {
    expect.hasAssertions();

    const region = RegionId.Fontaine;
    const areaIds = ["belleau-region", "beryl-region"] as const;
    const [laidKey, failingKey] = areaIds.map((areaId) => GameDataKeys.ground[region][areaId]);
    assert.exists(laidKey);
    assert.exists(failingKey);
    const consoleError = vi.spyOn(console, "error").mockReturnValue();
    const laidRead = Promise.withResolvers<RegionGround>();
    const error = new Error("ground");
    vi.mocked(selectLaidGroundKeys).mockReturnValueOnce([laidKey, failingKey]);
    vi.mocked(readGameData).mockImplementation((_url, key) => {
      if (key === laidKey) return laidRead.promise;
      if (key === failingKey) return Promise.reject(error);
      return Promise.resolve(undefined);
    });
    const areas = areaIds.map((areaId) => createArea(areaId, createSquare(0, 0)));
    const { laidRegionMap } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      { regions: [{ areas, id: region, name: region }] },
      ref(true),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect(laidRegionMap.value.size).toBe(0);

    laidRead.resolve({ base: 0, features: [], hills: [] });
    await flushReads();

    expect(consoleError).toHaveBeenCalledExactlyOnceWith(error);
    expect(laidRegionMap.value.get(region)?.grounds).toHaveLength(1);

    camera.value = { position: { x: 100, z: 0 } };
    renderFrame(onBeforeRender);

    expect(vi.mocked(readGameData).mock.calls.filter(([_url, key]) => key === failingKey)).toHaveLength(2);
    expect(vi.mocked(readGameData).mock.calls.filter(([_url, key]) => key === laidKey)).toHaveLength(1);
  });

  test("the world is ready without a region in reach that the camera does not stand in", async () => {
    expect.hasAssertions();

    // Liyue's square lies 150 metres past the camera's, within reach, and its read never arrives
    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      id === NEAR_REGION_ID ? Promise.resolve(createLoadedRegion(id)) : new Promise<LoadedRegion>(() => {}),
    );
    const neighbourCatalogue: Catalogue = {
      regions: [
        { areas: [createArea("id", createSquare(0, 0))], id: NEAR_REGION_ID, name: NEAR_REGION_ID },
        { areas: [createArea("id", createSquare(200, 0))], id: FAR_REGION_ID, name: FAR_REGION_ID },
      ],
    };
    const { isRegionDataSettled } = useRegionData(
      new Vector3(),
      "",
      "game-data",
      neighbourCatalogue,
      ref(false),
      createRegionRecordWorker,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      isSettled: isRegionDataSettled.value,
      reads: vi.mocked(readLoadedRegion).mock.calls.map(([_regionDataBaseUrl, _gameDataBaseUrl, id]) => id),
    }).toStrictEqual({ isSettled: true, reads: [NEAR_REGION_ID] });
  });
});
