import type { PlantedTerrainTile } from "#src/models/shared/PlantedTerrainTile";
import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { TerrainTileRequest } from "#src/models/world/TerrainTileRequest";
import type { TerrainWorkerContext } from "#src/models/world/TerrainWorkerContext";
import type { TerrainWorkerFailure } from "#src/models/world/TerrainWorkerFailure";
import type { TerrainWorkerGround } from "#src/models/world/TerrainWorkerGround";
import type { TerrainWorkerMessage } from "#src/models/world/TerrainWorkerMessage";

import { TerrainWorkerMessageKind } from "#src/models/world/TerrainWorkerMessageKind";
import { computeWindrisePlants } from "#src/services/windrise/computeWindrisePlants";
import { WINDRISE_SEED } from "#src/services/windrise/constants";
import { createWorldGroundPaint } from "#src/services/world/createWorldGroundPaint";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { layRegionGrounds } from "#src/services/world/layRegionGrounds";
import { computeTerrainTile, getTerrainTileLevel } from "genshin-engine/worker";

// What the tiles are computed with, built from the ground the world's first message to the worker loads.
// It also takes the regions' grounds laid over it so far, and is built again as each region's ground arrives
let context: TerrainWorkerContext | undefined;
let loadedGround: TerrainWorkerGround | undefined;
let laidRegionMap: ReadonlyMap<string, LaidRegion> = new Map();
// Tiles asked for before the ground loads, answered in the order they came once it does
let queuedRequests: TerrainTileRequest[] = [];
// The tiles' heights, paint and flowers over the loaded ground with the regions' grounds laid over it so far
const createContext = ({
  baseGrounds,
  groundLayers,
  surfaces,
  waterLevel,
}: TerrainWorkerGround): TerrainWorkerContext => {
  const { color, layers } = surfaces.Ground;
  const laidRegions = [...laidRegionMap.values()];
  const { getWeights, writeColor } = createWorldGroundPaint(
    { colors: layers, field: groundLayers },
    laidRegions.flatMap(({ paint }) => paint ?? []),
    color,
    WINDRISE_SEED + 1,
  );
  return {
    plantsGround: { getHeight: createWorldHeight(baseGrounds, laidRegions), getWeights, waterLevel },
    writeColor,
  };
};
// Builds a tile's heights and its plants over the ground
const buildPlantedTerrainTile = (
  request: TerrainTileRequest,
  { plantsGround, writeColor }: TerrainWorkerContext,
): PlantedTerrainTile => {
  const { finestTileSize, key } = request;
  const terrainTile = computeTerrainTile({ ...request, getHeight: plantsGround.getHeight, writeColor });
  const { plantColors, plantMatrices } =
    getTerrainTileLevel(key) === 0
      ? computeWindrisePlants(key, finestTileSize, plantsGround)
      : { plantColors: new Float32Array(), plantMatrices: new Float32Array() };
  return { ...terrainTile, plantColors, plantMatrices };
};
// The worker imports no package but three, so a build that throws is read as a rejection by allSettled.
// It is not read through its getResult.
// A tile that fails is answered with its key, so the world releases it instead of waiting on it
const answerTile = async (request: TerrainTileRequest, terrainWorkerContext: TerrainWorkerContext) => {
  const [outcome] = await Promise.allSettled([
    Promise.try(() => buildPlantedTerrainTile(request, terrainWorkerContext)),
  ]);
  if (outcome.status === "rejected") {
    console.error(outcome.reason);
    const failure: TerrainWorkerFailure = { key: request.key, kind: TerrainWorkerMessageKind.Failed };
    self.postMessage(failure, { transfer: [] });
    return;
  }
  const { coarseColors, coarseNormals, coarsePositions, colors, normals, plantColors, plantMatrices, positions } =
    outcome.value;
  self.postMessage(outcome.value, {
    transfer: [
      coarseColors.buffer,
      coarseNormals.buffer,
      coarsePositions.buffer,
      colors.buffer,
      normals.buffer,
      plantColors.buffer,
      plantMatrices.buffer,
      positions.buffer,
    ],
  });
};
const handleMessage = async (message: TerrainWorkerMessage) => {
  if (message.kind === TerrainWorkerMessageKind.RegionGrounds) {
    laidRegionMap = layRegionGrounds(laidRegionMap, message.regionId, message.arriving);
    if (loadedGround) context = createContext(loadedGround);
    return;
  }
  if (message.kind === TerrainWorkerMessageKind.Load) {
    loadedGround = message.ground;
    const loadedContext = createContext(loadedGround);
    context = loadedContext;
    // Each tile's build runs as it is called and posts in the order they were, so the queue is answered in order
    const pendingRequests = queuedRequests;
    queuedRequests = [];
    await Promise.all(pendingRequests.map((request) => answerTile(request, loadedContext)));
    return;
  }
  if (!context) {
    queuedRequests.push(message.request);
    return;
  }
  await answerTile(message.request, context);
};
// Generates the world's ground a tile at a time off the main thread, and hands each tile's arrays back without a copy.
// The plants no record places are scattered on each finest tile beside it.
// The worker lives as long as the world does, so its ground is loaded once, ahead of any tile.
// A tile therefore costs its heights and its plants and nothing to start.
// A region's ground is laid over it as the region comes within reach, and every tile asked for after is raised by it
self.onmessage = (event: MessageEvent<TerrainWorkerMessage>) => handleMessage(event.data);
