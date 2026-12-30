import type { PlantedTerrainTile } from "#src/models/shared/PlantedTerrainTile";
import type { TerrainWorkerMessage } from "#src/models/world/TerrainWorkerMessage";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { regionGroundSchema } from "#src/models/world/RegionGround";
import { TerrainWorkerMessageKind } from "#src/models/world/TerrainWorkerMessageKind";
import { gameDataLockKeys } from "#src/services/data/gameDataLockKeys";
import { readGameData } from "#src/services/data/readGameData";
import { readWindriseData } from "#src/services/windrise/readWindriseData";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { toLaidGround } from "#src/services/world/toLaidGround";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { getTerrainTileKey, TerrainFeatureKind } from "genshin-engine";
import { isAbsolute, resolve } from "node:path";
import { scan } from "rolldown/experimental";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const { baseGrounds, groundLayers, surfaces, water } = await readWindriseData(GAME_DATA_LOCAL_BASE_URL);
const { regions } = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);
const grounds = await Promise.all(
  selectLaidGroundKeys(gameDataLockKeys).map(async (key) =>
    toLaidGround(key, await readGameData(GAME_DATA_LOCAL_BASE_URL, key, regionGroundSchema), regions),
  ),
);

describe("terrainTileWorker", () => {
  const postMessage = vi.fn<(message: PlantedTerrainTile, options: StructuredSerializeOptions) => void>();
  // The worker sets its message handler as `self.onmessage`, read off the stubbed global the test gives it
  const worker: {
    onmessage?: (event: MessageEvent<TerrainWorkerMessage>) => Promise<void> | void;
    postMessage: typeof postMessage;
  } = { postMessage };
  const tileMessage: TerrainWorkerMessage = {
    kind: TerrainWorkerMessageKind.Tile,
    request: { cellsPerSide: 1, finestTileSize: 1, key: getTerrainTileKey(0, 0, 0) },
  };
  const loadMessage: TerrainWorkerMessage = {
    ground: { baseGrounds, groundLayers, surfaces, waterLevel: water.level },
    kind: TerrainWorkerMessageKind.Load,
  };
  const receive = async (message: TerrainWorkerMessage): Promise<void> => {
    assert.exists(worker.onmessage);
    await worker.onmessage(new MessageEvent("message", { data: message }));
  };

  beforeEach(async () => {
    vi.stubGlobal("self", worker);
    // Imported afresh for each test, so each starts a worker with no ground loaded
    vi.resetModules();
    await import("#src/workers/terrainTile.worker");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("answers a tile asked for before its ground is loaded once the ground arrives", async () => {
    expect.hasAssertions();

    await receive(tileMessage);
    const postedBeforeLoad = postMessage.mock.calls.length;
    await receive(loadMessage);

    expect({ postedAfterLoad: postMessage.mock.calls.length, postedBeforeLoad }).toStrictEqual({
      postedAfterLoad: 1,
      postedBeforeLoad: 0,
    });
  });

  test("computes a tile's heights over the ground it was loaded with", async () => {
    expect.hasAssertions();

    const getGroundHeight = createWorldHeight(baseGrounds, []);
    await receive(loadMessage);
    await receive(tileMessage);

    assert.exists(postMessage.mock.lastCall);

    expect(postMessage.mock.lastCall[0].positions).toStrictEqual(
      new Float32Array([
        0,
        getGroundHeight(0, 0),
        0,
        1,
        getGroundHeight(1, 0),
        0,
        0,
        getGroundHeight(0, 1),
        1,
        1,
        getGroundHeight(1, 1),
        1,
      ]),
    );
  });

  test("raises a tile asked for after the regions' grounds arrive by them", async () => {
    expect.hasAssertions();

    const [plateau] = grounds.flatMap(({ ground }) =>
      ground.features.flatMap((feature) => (feature.kind === TerrainFeatureKind.Plateau ? [feature] : [])),
    );
    assert.exists(plateau);
    const x = Math.round(plateau.x);
    const z = Math.round(plateau.z);
    const getGroundHeight = createWorldHeight(baseGrounds, [{ grounds }]);
    await receive(loadMessage);
    const { kind, regionId } = { kind: TerrainWorkerMessageKind.RegionGrounds, regionId: "regionId" } as const;
    await receive({ arriving: { grounds: grounds.slice(0, 1) }, kind, regionId });
    await receive({ arriving: { grounds: grounds.slice(1) }, kind, regionId });
    await receive({
      kind: TerrainWorkerMessageKind.Tile,
      request: { cellsPerSide: 1, finestTileSize: 1, key: getTerrainTileKey(0, x, z) },
    });

    assert.exists(postMessage.mock.lastCall);

    expect(postMessage.mock.lastCall[0].positions).toStrictEqual(
      new Float32Array([
        0,
        getGroundHeight(x, z),
        0,
        1,
        getGroundHeight(x + 1, z),
        0,
        0,
        getGroundHeight(x, z + 1),
        1,
        1,
        getGroundHeight(x + 1, z + 1),
        1,
      ]),
    );
  });

  test("imports no package but three, reaching the engine through its generators alone", async () => {
    expect.hasAssertions();

    const moduleIds: string[] = [];
    await scan({
      // Every bare specifier but the engine's is left as its name, so the names in the graph are the packages it loads
      external: (id, _importer, isResolved) =>
        !isResolved && !isAbsolute(id) && /^[\w@]/u.test(id) && !id.startsWith("genshin-engine"),
      input: resolve(import.meta.dirname, "terrainTile.worker.ts"),
      plugins: [
        {
          buildEnd() {
            moduleIds.push(...this.getModuleIds());
          },
          name: "module-ids",
        },
      ],
      resolve: { conditionNames: [SOURCE_CONDITION, "import", "default"] },
    });

    expect(moduleIds.filter((id) => !isAbsolute(id))).toStrictEqual(["three"]);
  });
});
