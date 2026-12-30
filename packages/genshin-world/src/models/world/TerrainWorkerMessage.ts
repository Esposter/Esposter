import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { TerrainTileRequest } from "#src/models/world/TerrainTileRequest";
import type { TerrainWorkerGround } from "#src/models/world/TerrainWorkerGround";
import type { TerrainWorkerMessageKind } from "#src/models/world/TerrainWorkerMessageKind";

// A message to a terrain worker: the ground it loads before its first tile, a region's grounds that have arrived to lay
// Over it, with what they share the first time, or a tile it computes over that ground
export type TerrainWorkerMessage =
  | { arriving: LaidRegion; kind: typeof TerrainWorkerMessageKind.RegionGrounds; regionId: string }
  | { ground: TerrainWorkerGround; kind: typeof TerrainWorkerMessageKind.Load }
  | { kind: typeof TerrainWorkerMessageKind.Tile; request: TerrainTileRequest };
