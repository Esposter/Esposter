/* oxlint-disable typescript/no-inferrable-types -- `isolatedDeclarations` demands the annotation a template literal
   would otherwise infer; `isolatedDeclarations` demands the annotation this pattern would otherwise infer;
   isolatedDeclarations demands the annotation this value would otherwise infer */
import type { ProvenanceSource } from "#src/models/provenance/ProvenanceSource";

import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { MEBIBYTE } from "#src/services/shared/constants";
import { join } from "node:path";

// The open world's streams: a tile's StreamGen blob and a city area's are named by their path's hash under this folder,
// Each blob's index beside it under the same name with this suffix (`getStreamBlobName`)
export const STREAM_PATH_PREFIX = "Build/LevelStreaming/Level/OpenWorld/BigWorld/StreamGen/";
export const STREAM_INDEX_SUFFIX = "_Index";
// A tile's name, its column and row, and its terrain's TerrainData, which the tile's name names with the `.bin` suffix
export const TILE_NAME_PREFIX = "BigWorld";
export const TERRAIN_NAME_PREFIX = "BigWorldTerrain";
// The mark every terrain asset's name carries, a tile's textures and the level and home terrains' alike
export const TERRAIN_NAME_MARK = "Terrain";
export const TERRAIN_NAME_SUFFIX = ".bin";
// The half side of the square round a capital that its reference is shot across, in metres either way. A city's view
// Covers its own tile's width and a little past it
export const CAPITAL_VIEW_METRES = 512;
// The radius round a capital's landmark, in metres, within which the architecture its prefabs are built of is rooted
// Whole, past the view: a landmark stands on a tower or a wall the view's edge can cut. Its tiles are read as well
export const ARCHITECTURE_VIEW_METRES = 600;
// The file a derived world block is written beside its exports, which every reader of the world reads back
export const WORLD_JSON_NAME = "world.json";
// The game's table of every LOD-grouped prefab, a MonoBehaviour keyed by the prefab's world id, whose placements carry
// No path hash of their own (`parseLodInfoMap`)
export const LOD_INFO_MAP_NAME = "LODFinInfoMap";
// The community's asset index (the one published per version up to 2.6, radioegor146/gi-asset-indexes, its mapped file
// For 2.6.0), which names every asset by its path and so turns a placement's 64-bit path hash back into the
// Prefab's name. Read by the derivation alone, and fetched into its folder when missing (`ensureAssetPathIndex`). It is
// Fetched at the one commit that last changed the file, never at the branch, and the SHA-256 of the file at that commit
// Is the one the derived names are recorded with
export const ASSET_PATH_INDEX_COMMIT = "3192b1759a6d1f6879cc348ad92e078092c1fb9f";
export const ASSET_PATH_INDEX_SHA256 = "108ea704b12389a76f547e459dfdfb1c938c111d99ad62524a80f3e02eb198c4";
export const ASSET_PATH_INDEX_URL: string = `https://raw.githubusercontent.com/radioegor146/gi-asset-indexes/${ASSET_PATH_INDEX_COMMIT}/mapped/GenshinImpact_2.6.0.zip_31049740.blk.asset_index.json`;
// The index as a source an output built from its derived names is stamped with.
// That is the commit it is fetched at and its SHA-256.
export const ASSET_PATH_INDEX_SOURCE: ProvenanceSource = {
  commit: ASSET_PATH_INDEX_COMMIT,
  name: "asset-path index",
  sha256: ASSET_PATH_INDEX_SHA256,
};
// The index is about 92 MB, so its fetch is bounded by minutes rather than the requests' seconds
export const ASSET_PATH_INDEX_TIMEOUT_MILLISECONDS: number = Temporal.Duration.from({ minutes: 10 }).total(
  "milliseconds",
);
// The most of the index a fetch holds whole: the index is about 92 MB, so the bound sits past it
export const ASSET_PATH_INDEX_MAX_BYTES: number = 128 * MEBIBYTE;
export const ASSET_PATH_INDEX_PATH: string = join(PARITY_DIRECTORY, "asset-index", "gi-2.6.0.json");
// A prefab's stem starts with one of the open world's name roots.
// Each is the folder its prefabs sit under in the game's tree.
export const PREFAB_ROOT_MAP: Record<string, string> = {
  Area: "ART/Stages/Area",
  Indoor: "ART/Stages/Indoor",
  Level: "ART/Stages/Level",
};
export const PREFAB_STEM_REGEX: RegExp = /^(?:Area|Indoor|Level)_/u;
// A city area's blob and its index are named `Area_<code>_City` and `Area_<code>_City_Index`.
// The code is the one the area is known by.
export const CITY_AREA_PREFIX = "Area_";
export const CITY_AREA_SUFFIX = "_City";
// Every city area's extent, kept for one game version beside the exports and outside the repository
export const CITY_AREA_FILE_PATH: string = join(PARITY_DIRECTORY, "city-areas.json");
export const CITY_AREA_EXPORTS_DIRECTORY: string = join(PARITY_DIRECTORY, "city-areas", "exports");

export const CITY_INDEX_SUFFIX: string = `${CITY_AREA_SUFFIX}${STREAM_INDEX_SUFFIX}`;
