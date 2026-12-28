import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { MEBIBYTE } from "@esposter/shared";
import { join } from "node:path";

// The open world's streams: a tile's StreamGen blob and a city area's are named by their path's hash under this folder,
// Each blob's index beside it under the same name with this suffix (`getStreamBlobName`)
export const STREAM_PATH_PREFIX = "Build/LevelStreaming/Level/OpenWorld/BigWorld/StreamGen/";
export const STREAM_INDEX_SUFFIX = "_Index";
// What each stream's two tables of the values its placements set are kept under beside its index, past its name: which
// Variant of its prefab each placement is drawn in, and every prefab's variants. The game names both by the hash of the
// Stream's name (`getNameHash`), so only the script each is of tells them apart, held here as its path ID
export const STREAM_TEMPLATES_SUFFIX = "_Templates";
export const STREAM_VARIANTS_SUFFIX = "_Variants";
export const STREAM_TABLE_SUFFIXES: ReadonlyMap<bigint, string> = new Map([
  [1_886_866_134_431_269_408n, STREAM_VARIANTS_SUFFIX],
  [7_359_684_257_263_671_956n, STREAM_TEMPLATES_SUFFIX],
]);
// The number the game gives a prefab's finest level of detail
export const FINEST_LEVEL = 0;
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
// The game's table of every prefab drawn at one level of detail alone, a MonoBehaviour keyed as the LOD table is
// (`parseVoInfoMap`)
export const VO_INFO_MAP_NAME = "VOFinInfoMap";
// What the name of a prefab the game assembles as it runs ends in: it holds no mesh, only the group asset its parts are
// Listed in (`parseModuleGroup`)
export const MODULE_GROUP_NAME_SUFFIX = "_Mlod";
// The game's own index of its files, which names the file every path hash stands in (`parseFileIndex`): a binary asset
// Named, as each is, by its path's hash, in the block every client keeps it in
export const FILE_INDEX_BLOCK = "00/31049740.blk";
export const FILE_INDEX_NAME = "0000006f";
// The community's asset index (the one published per version up to 2.6, radioegor146/gi-asset-indexes, its mapped file
// For 2.6.0), which names every asset by its path and so turns a placement's 64-bit path hash back into the
// Prefab's name. Fetched into its folder when missing (`ensureAssetPathIndex`). It is
// Fetched at the one commit that last changed the file, never at the branch, and a fetched or held copy whose SHA-256
// Is not that file's is refused
export const ASSET_PATH_INDEX_COMMIT = "3192b1759a6d1f6879cc348ad92e078092c1fb9f";
export const ASSET_PATH_INDEX_SHA256 = "108ea704b12389a76f547e459dfdfb1c938c111d99ad62524a80f3e02eb198c4";
export const ASSET_PATH_INDEX_URL: string = `https://raw.githubusercontent.com/radioegor146/gi-asset-indexes/${ASSET_PATH_INDEX_COMMIT}/mapped/GenshinImpact_2.6.0.zip_31049740.blk.asset_index.json`;
// The index is about 92 MB, so its fetch is bounded by minutes rather than the requests' seconds
export const ASSET_PATH_INDEX_TIMEOUT_MILLISECONDS: number = Temporal.Duration.from({ minutes: 10 }).total(
  "milliseconds",
);
// The most of the index a fetch holds whole: the index is about 92 MB, so the bound sits past it
export const ASSET_PATH_INDEX_MAX_BYTES: number = 128 * MEBIBYTE;
export const ASSET_PATH_INDEX_PATH: string = join(PARITY_DIRECTORY, "asset-index", "gi-2.6.0.json");
// A city area's blob and its index are named `Area_<code>_City` and `Area_<code>_City_Index`.
// The code is the one the area is known by.
export const CITY_AREA_PREFIX = "Area_";
export const CITY_AREA_SUFFIX = "_City";
// Every city area's extent, kept for one game version beside the exports and outside the repository
export const CITY_AREA_FILE_PATH: string = join(PARITY_DIRECTORY, "city-areas.json");
export const CITY_AREA_EXPORTS_DIRECTORY: string = join(PARITY_DIRECTORY, "city-areas", "exports");

export const CITY_INDEX_SUFFIX: string = `${CITY_AREA_SUFFIX}${STREAM_INDEX_SUFFIX}`;
