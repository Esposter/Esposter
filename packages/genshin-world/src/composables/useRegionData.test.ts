import type { Catalogue } from "#src/models/world/Catalogue";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { WorldFrame } from "#src/models/world/WorldFrame";
import type { GroundPoint } from "genshin-engine";

import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { useRegionData } from "#src/composables/useRegionData";
import { ChestKind } from "#src/models/chest/ChestKind";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { readRegionChestPlaces } from "#src/services/chest/readRegionChestPlaces";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";
import { createWorldFrame } from "#src/services/shared/createWorldFrame.test";
import { flushReads } from "#src/services/shared/flushReads.test";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { readLoadedRegion } from "#src/services/world/readLoadedRegion";
import { Vector3 } from "three";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ref, shallowReactive } from "vue";

const { camera, onBeforeRender } = vi.hoisted(() => ({
  camera: { value: { position: { x: 0, z: 0 } } },
  onBeforeRender: vi.fn<(callback: () => void) => void>(),
}));

vi.mock(import("#src/services/chest/readRegionChestPlaces"));
vi.mock(import("#src/services/data/readRegionPlaces"));
vi.mock(import("#src/services/world/readLoadedRegion"));
// No ground piece is laid over either region, so the only reads the camera makes are the regions' own
vi.mock(import("#src/services/world/selectLaidGroundKeys"), () => ({ selectLaidGroundKeys: () => [] }));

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
  // Each frame hands the composable's callback the camera the test stands, as a frame of the scene does
  const onFrame: WorldFrame = createWorldFrame(onBeforeRender, camera);

  beforeEach(() => {
    camera.value = { position: { x: 0, z: 0 } };
    vi.stubGlobal("ref", ref);
    vi.stubGlobal("shallowReactive", shallowReactive);
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  // The regions are the lock's own, so each one's chest record is named by its key
  const NEAR_REGION_ID = "mondstadt";
  const FAR_REGION_ID = "liyue";
  // Dragonspine lies in reach beside Mondstadt, and the lock holds no chest record for it
  const NO_RECORD_REGION_ID = "dragonspine";
  const FAR_POSITION = { x: 10_050, z: 10_050 };
  const CHEST = { id: "id", kind: ChestKind.Common, position: { x: 10, z: 10 } };
  const PUZZLE_PLACE = { id: "id", kind: PuzzleKind.Seelie, position: { x: 10, z: 10 } };
  const MATERIAL_SOURCE = { id: "id", kind: { hasStandIn: true, itemId: 1 }, position: { x: 10, z: 10 } };
  const catalogue: Catalogue = {
    regions: [
      { areas: [createArea("id", createSquare(0, 0))], id: NEAR_REGION_ID, name: NEAR_REGION_ID },
      { areas: [createArea("id", createSquare(0, 0))], id: NO_RECORD_REGION_ID, name: NO_RECORD_REGION_ID },
      {
        areas: [createArea("id", createSquare(FAR_POSITION.x, FAR_POSITION.z))],
        id: FAR_REGION_ID,
        name: FAR_REGION_ID,
      },
    ],
  };

  test("a region's chest record is read once in reach and kept after", async () => {
    expect.hasAssertions();

    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      Promise.resolve(createLoadedRegion(id)),
    );
    vi.mocked(readRegionChestPlaces).mockResolvedValue([CHEST]);
    const { regionChestMap } = useRegionData(new Vector3(), "regions", "game-data", catalogue, ref(true), onFrame);
    renderFrame(onBeforeRender);
    await flushReads();

    expect(readRegionChestPlaces).toHaveBeenCalledExactlyOnceWith("game-data", "chests/mondstadt");

    camera.value = { position: FAR_POSITION };
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi.mocked(readRegionChestPlaces).mock.calls,
      keys: [...regionChestMap.keys()],
      nearChests: regionChestMap.get(NEAR_REGION_ID),
    }).toStrictEqual({
      calls: [
        ["game-data", "chests/mondstadt"],
        ["game-data", "chests/liyue"],
      ],
      keys: [NEAR_REGION_ID, FAR_REGION_ID],
      nearChests: [CHEST],
    });
  });

  test("a region with no published chest record offers no chest", async () => {
    expect.hasAssertions();

    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      Promise.resolve(createLoadedRegion(id)),
    );
    vi.mocked(readRegionChestPlaces).mockResolvedValue([CHEST]);
    const { regionChestMap } = useRegionData(new Vector3(), "regions", "game-data", catalogue, ref(true), onFrame);
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi.mocked(readRegionChestPlaces).mock.calls,
      hasNoRecordRegion: regionChestMap.has(NO_RECORD_REGION_ID),
    }).toStrictEqual({ calls: [["game-data", "chests/mondstadt"]], hasNoRecordRegion: false });
  });

  test("a region's puzzle places are read by its key once in reach, and a region with no key reads none", async () => {
    expect.hasAssertions();

    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      Promise.resolve(createLoadedRegion(id)),
    );
    vi.mocked(readRegionChestPlaces).mockResolvedValue([CHEST]);
    vi.mocked(readRegionPlaces).mockImplementation((_gameDataBaseUrl, key) =>
      Promise.resolve(key.startsWith("puzzles/") ? [PUZZLE_PLACE] : []),
    );
    const { regionPuzzlePlaceMap } = useRegionData(
      new Vector3(),
      "regions",
      "game-data",
      catalogue,
      ref(true),
      onFrame,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      calls: vi
        .mocked(readRegionPlaces)
        .mock.calls.filter(([, key]) => key.startsWith("puzzles/"))
        .map(([gameDataBaseUrl, key]) => [gameDataBaseUrl, key]),
      nearPlaces: regionPuzzlePlaceMap.get(NEAR_REGION_ID),
      noRecordPlaces: regionPuzzlePlaceMap.has(NO_RECORD_REGION_ID),
    }).toStrictEqual({
      calls: [["game-data", "puzzles/mondstadt"]],
      nearPlaces: [PUZZLE_PLACE],
      noRecordPlaces: false,
    });
  });

  test("a region's material sources are read by its key once in reach, and a keyless region reads none", async () => {
    expect.hasAssertions();

    vi.mocked(readLoadedRegion).mockImplementation((_regionDataBaseUrl, _gameDataBaseUrl, id) =>
      Promise.resolve(createLoadedRegion(id)),
    );
    vi.mocked(readRegionPlaces).mockImplementation((_gameDataBaseUrl, key) =>
      Promise.resolve(key.startsWith("materialSources/") ? [MATERIAL_SOURCE] : []),
    );
    const { regionMaterialSourceMap } = useRegionData(
      new Vector3(),
      "regions",
      "game-data",
      catalogue,
      ref(true),
      onFrame,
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
      noRecordPlaces: regionMaterialSourceMap.has(NO_RECORD_REGION_ID),
    }).toStrictEqual({
      calls: [
        ["game-data", "materialSources/mondstadt"],
        ["game-data", "materialSources/liyue"],
      ],
      keys: [NEAR_REGION_ID, FAR_REGION_ID],
      nearPlaces: [MATERIAL_SOURCE],
      noRecordPlaces: false,
    });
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
      "regions",
      "game-data",
      neighbourCatalogue,
      ref(false),
      onFrame,
    );
    renderFrame(onBeforeRender);
    await flushReads();

    expect({
      isSettled: isRegionDataSettled.value,
      reads: vi.mocked(readLoadedRegion).mock.calls.map(([_regionDataBaseUrl, _gameDataBaseUrl, id]) => id),
    }).toStrictEqual({ isSettled: true, reads: [NEAR_REGION_ID] });
  });
});
