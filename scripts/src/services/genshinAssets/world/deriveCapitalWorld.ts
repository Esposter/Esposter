import type { ComponentDirectory } from "#src/models/genshinAssets/shared/ComponentDirectory";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";
import type { WorldStreamPrefab } from "#src/models/genshinAssets/world/WorldStreamPrefab";
import type { WorldView } from "#src/models/genshinAssets/world/WorldView";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { readGroundPieceAreas } from "#src/services/genshinAssets/fit/readGroundPieceAreas";
import { GENSHIN_ANIMESTUDIO_OPTIONS, TERRAIN_TILE_SIZE } from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { checkIsInArchitectureView } from "#src/services/genshinAssets/world/checkIsInArchitectureView";
import { checkIsInView } from "#src/services/genshinAssets/world/checkIsInView";
import { computeViewMetres } from "#src/services/genshinAssets/world/computeViewMetres";
import {
  ARCHITECTURE_VIEW_METRES,
  STREAM_INDEX_SUFFIX,
  TERRAIN_NAME_MARK,
  TERRAIN_NAME_PREFIX,
} from "#src/services/genshinAssets/world/constants";
import { exportTerrainTiles } from "#src/services/genshinAssets/world/exportTerrainTiles";
import { exportWorldStreams } from "#src/services/genshinAssets/world/exportWorldStreams";
import { getCityStreamName } from "#src/services/genshinAssets/world/getCityStreamName";
import { getCoveredTiles } from "#src/services/genshinAssets/world/getCoveredTiles";
import { getOutlineTiles } from "#src/services/genshinAssets/world/getOutlineTiles";
import { getReferenceCameraPlaces } from "#src/services/genshinAssets/world/getReferenceCameraPlaces";
import { getStreamBlobName } from "#src/services/genshinAssets/world/getStreamBlobName";
import { getTerrainSearchBlocks } from "#src/services/genshinAssets/world/getTerrainSearchBlocks";
import { getTerrainTileNames } from "#src/services/genshinAssets/world/getTerrainTileNames";
import { getWorldTileName } from "#src/services/genshinAssets/world/getWorldTileName";
import { readCityAreas } from "#src/services/genshinAssets/world/readCityAreas";
import { readDerivedWorldPlace } from "#src/services/genshinAssets/world/readDerivedWorldPlace";
import { readFileIndex } from "#src/services/genshinAssets/world/readFileIndex";
import { readHeldSceneTagIds } from "#src/services/genshinAssets/world/readHeldSceneTagIds";
import { readModuleGroups } from "#src/services/genshinAssets/world/readModuleGroups";
import { readPrefabFiles } from "#src/services/genshinAssets/world/readPrefabFiles";
import { readPrefabPathHashes } from "#src/services/genshinAssets/world/readPrefabPathHashes";
import { readStreamPlacements } from "#src/services/genshinAssets/world/readStreamPlacements";
import { readSubareaArea } from "#src/services/genshinAssets/world/readSubareaArea";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { selectCapitalPlacements } from "#src/services/genshinAssets/world/selectCapitalPlacements";
import { selectCityAreasInView } from "#src/services/genshinAssets/world/selectCityAreasInView";
import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { toOutlineExtent } from "#src/services/genshinAssets/world/toOutlineExtent";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A region's open world block derived from its capital the way Windrise's is laid out, with no hand step. The tiles its
// View and its architecture radius cover are read, with the StreamGen blob of every city area they reach. The view is
// As wide as the farthest camera its references are shot from (`computeViewMetres`), and takes in every area its ground
// Is fitted in besides, so nothing its records hold ground for is left bare. Those blobs are all read by path hash. The
// Placements those select are read too: every one in view, and each architecture placement within the radius. Each
// Prefab of them is the file its path hash names in the game's own index of its files, and is rooted at that file's one
// Object with no parent. The 2x2 of terrain tiles its place stands in is read as well. A sub-area's place is its
// Outline's centre, and its terrain is the tiles its outline reaches instead of the region's. Each step reads the
// Game's own data: its file index, the CAB map, the blobs and the game's tables of its prefabs. So a region or a
// Sub-area gives only its own place. It returns the block with the lines that report what did not resolve.
export const deriveCapitalWorld = async (
  component: DerivedAssetComponent,
  directory: ComponentDirectory,
  dumpLayouts: (blocks: readonly string[]) => Promise<void>,
  cabMap: ReadonlyMap<string, CabEntry>,
): Promise<{ lines: string[]; world: WorldOptions }> => {
  const windriseWorld = DerivedAssetComponentMap[DerivedAssetComponent.Windrise].world;
  if (!windriseWorld) throw new InvalidOperationError(Operation.Read, component, "has no origin to stand round");
  const subarea = await readSubareaArea(component);
  const place = await readDerivedWorldPlace(component, subarea);
  const worldOrigin = await readWorldOrigin(component);
  const viewMetres = computeViewMetres(place, getReferenceCameraPlaces(component, worldOrigin));
  const reach = Math.max(ARCHITECTURE_VIEW_METRES, viewMetres);
  const groundPieceAreas = subarea ? [subarea] : await readGroundPieceAreas(component);
  const outlines = groundPieceAreas.map(({ outline }) =>
    outline.map((point) => toCapitalWorldPlace(point, worldOrigin)),
  );
  const view: WorldView = { outlines, place, viewMetres };
  const lines: string[] = [];
  // Each covered tile's blob and index are read, then those of every city area the view reaches.
  // They are found by the names their path hash and index name give.
  // A city area's blob holds the props and buildings the tiles do not.
  const tiles = [
    ...getCoveredTiles(place, reach),
    ...groundPieceAreas.flatMap(({ outline }) => getOutlineTiles(outline, worldOrigin)),
  ];
  const tileNames = [...new Set(tiles.map(({ column, row }) => getWorldTileName(column, row)))];
  const outlineExtents = outlines.map((outline) => toOutlineExtent(outline));
  const cityCodes = selectCityAreasInView(await readCityAreas(), place, reach, outlineExtents).map(({ code }) => code);
  lines.push(
    `${cityCodes.length} city areas within ${reach} metres of the place or on its areas${cityCodes.length > 0 ? `: ${cityCodes.join(", ")}` : ""}`,
  );
  const streamNames = [...tileNames, ...cityCodes.map((code) => getCityStreamName(code))];
  const streamAssetNames = new Set(
    streamNames.flatMap((streamName) => [getStreamBlobName(streamName), `${streamName}${STREAM_INDEX_SUFFIX}`]),
  );
  const streamAssets = await readIndexedAssets(({ name }) => streamAssetNames.has(name), GENSHIN_ANIMESTUDIO_OPTIONS);
  const streams: WorldOptions["streams"] = [];
  for (const streamName of streamNames) {
    const blobName = getStreamBlobName(streamName);
    const indexName = `${streamName}${STREAM_INDEX_SUFFIX}`;
    const blob = streamAssets.find(({ name, type }) => name === blobName && type === AssetType.MiHoYoBinData);
    const index = streamAssets.find(({ name, type }) => name === indexName && type === AssetType.MonoBehaviour);
    if (blob && index) streams.push({ blob, index, prefabs: [] });
    else lines.push(`${streamName}: no stream in the asset index`);
  }
  await exportWorldStreams(streams, directory.world);
  // Each stream's placements that may be kept, read from the blobs the export just wrote.
  const heldSceneTagIds = readHeldSceneTagIds();
  const streamPlacements = await Promise.all(
    streams.map((stream) => readStreamPlacements(directory.world, stream, heldSceneTagIds)),
  );
  const nearPlacements = streamPlacements.map((placements) =>
    placements.filter(
      (placement) => checkIsInView(placement, view) || checkIsInArchitectureView(placement.position, place),
    ),
  );
  // The game's tables name a prefab by its world id, taken before what its placement carries.
  // A placement of one grouped by level of detail holds flags where another holds its path hash, or nothing.
  const pathHashMap = await readPrefabPathHashes(directory.world);
  const prefabIdPathHashMap = new Map(
    nearPlacements.flat().map(({ pathHash, prefabId }) => [prefabId, pathHashMap.get(prefabId) ?? pathHash] as const),
  );
  const fileIndex = await readFileIndex();
  const prefabFiles = await readPrefabFiles(fileIndex, prefabIdPathHashMap, directory.layout, dumpLayouts, cabMap);
  // A prefab the game assembles as it runs is laid out as its parts, each a prefab of its own
  const moduleGroups = await readModuleGroups(prefabFiles, cabMap);
  const partIds = new Set([...moduleGroups.values()].flat().map(({ prefabId }) => prefabId));
  const partPathHashMap = new Map(Array.from(partIds, (partId) => [partId, pathHashMap.get(partId) ?? ""]));
  const partFiles = await readPrefabFiles(fileIndex, partPathHashMap, directory.layout, dumpLayouts, cabMap);
  const unnamedPartIds = [...partIds].filter((partId) => !partFiles.has(partId));
  // A prefab with no root is left out of the world, so it is counted here, with the placements it draws
  const unrootedIds = new Set([...prefabIdPathHashMap.keys()].filter((prefabId) => !prefabFiles.has(prefabId)));
  const unrootedCount = nearPlacements.flat().filter(({ prefabId }) => unrootedIds.has(prefabId)).length;
  // The placements the capital keeps, by the names their roots carry
  const prefabNames = new Map(Array.from(prefabFiles, ([prefabId, { root }]) => [prefabId, root.name]));
  const viewPlacements = nearPlacements.map((placements) => selectCapitalPlacements(placements, prefabNames, view));
  const streamsWithPrefabs = streams.map(({ blob, index }, streamIndex) => ({
    blob,
    index,
    prefabs: [...new Set(viewPlacements[streamIndex]?.map(({ prefabId }) => prefabId))].flatMap(
      (prefabId): WorldStreamPrefab[] => {
        const parts = moduleGroups.get(prefabId);
        if (parts)
          return parts.flatMap(({ place: part, prefabId: partId }) => {
            const prefab = partFiles.get(partId)?.root;
            return prefab ? [{ part, prefab, prefabId }] : [];
          });
        const prefab = prefabFiles.get(prefabId)?.root;
        return prefab ? [{ prefab, prefabId }] : [];
      },
    ),
  }));
  // The terrain tiles the place's 2x2 and every area outline reach, each TerrainData found in the blocks naming a tile
  const capitalTile = { column: Math.floor(place.x / TERRAIN_TILE_SIZE), row: Math.floor(place.z / TERRAIN_TILE_SIZE) };
  const terrainNames = getTerrainTileNames(capitalTile, groundPieceAreas, worldOrigin);
  const terrainAssets = await readIndexedAssets(
    ({ name }) => name.includes(TERRAIN_NAME_MARK),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  // The blocks holding a tile's own textures are searched first, since a tile is often exported beside them.
  // A tile they lack is then searched for in every other block naming a terrain asset.
  // The index names no TerrainData.
  // But each block holding one names a terrain asset beside it, so a tile in none of these blocks is reported.
  const tileAssets = terrainAssets.filter(({ name }) => name.startsWith(TERRAIN_NAME_PREFIX));
  const nearTerrainBlocks = tileAssets
    .filter(({ name }) => terrainNames.some((terrainName) => name.startsWith(`${terrainName}_`)))
    .map(({ block }) => block);
  const tileBlocks = [...new Set([...nearTerrainBlocks, ...tileAssets.map(({ block }) => block)])];
  const tileFound = await exportTerrainTiles(terrainNames, tileBlocks, directory.world);
  const missingNames = terrainNames.filter((name) => !tileFound.has(name));
  const laterFound = await exportTerrainTiles(
    missingNames,
    getTerrainSearchBlocks(terrainAssets, tileBlocks),
    directory.world,
  );
  const terrainFound = new Map([...tileFound, ...laterFound]);
  const terrainTiles = terrainNames.flatMap((name) => {
    const block = terrainFound.get(name);
    if (block) return [{ block, name }];
    lines.push(`terrain ${name}: in no block of the asset index`);
    return [];
  });
  const placementCount = viewPlacements.reduce((count, placements) => count + placements.length, 0);
  lines.unshift(
    `${streamsWithPrefabs.length} streams, ${placementCount} placements selected`,
    `${prefabFiles.size} of ${prefabIdPathHashMap.size} prefabs rooted${unrootedIds.size > 0 ? `, unrooted (${unrootedCount} placements): ${[...unrootedIds].join(", ")}` : ""}`,
    `${moduleGroups.size} module groups of ${partIds.size} parts${unnamedPartIds.length > 0 ? `, parts with no prefab, a shadow's mesh among them: ${unnamedPartIds.join(", ")}` : ""}`,
  );
  return {
    lines,
    world: { origin: windriseWorld.origin, points: [], regionLandmarks: [], streams: streamsWithPrefabs, terrainTiles },
  };
};
