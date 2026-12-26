import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { ComponentDirectory } from "#src/models/genshinAssets/shared/ComponentDirectory";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { readGroundPieceAreas } from "#src/services/genshinAssets/fit/readGroundPieceAreas";
import { GENSHIN_ANIMESTUDIO_OPTIONS, TERRAIN_TILE_SIZE } from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { checkIsArchitectureName } from "#src/services/genshinAssets/world/checkIsArchitectureName";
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
import { getPathHashKey } from "#src/services/genshinAssets/world/getPathHashKey";
import { getPrefabNames } from "#src/services/genshinAssets/world/getPrefabNames";
import { getStreamBlobName } from "#src/services/genshinAssets/world/getStreamBlobName";
import { getTerrainSearchBlocks } from "#src/services/genshinAssets/world/getTerrainSearchBlocks";
import { getTerrainTileNames } from "#src/services/genshinAssets/world/getTerrainTileNames";
import { getWorldTileName } from "#src/services/genshinAssets/world/getWorldTileName";
import { namePrefabMeshes } from "#src/services/genshinAssets/world/namePrefabMeshes";
import { readAssetPathNames } from "#src/services/genshinAssets/world/readAssetPathNames";
import { readCityAreas } from "#src/services/genshinAssets/world/readCityAreas";
import { readDerivedPathNames } from "#src/services/genshinAssets/world/readDerivedPathNames";
import { readDerivedWorldPlace } from "#src/services/genshinAssets/world/readDerivedWorldPlace";
import { readLodPathHashes } from "#src/services/genshinAssets/world/readLodPathHashes";
import { readNamedObjects } from "#src/services/genshinAssets/world/readNamedObjects";
import { readPrefabBlocks } from "#src/services/genshinAssets/world/readPrefabBlocks";
import { readStreamPlacements } from "#src/services/genshinAssets/world/readStreamPlacements";
import { readSubareaArea } from "#src/services/genshinAssets/world/readSubareaArea";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { resolvePrefabRoot } from "#src/services/genshinAssets/world/resolvePrefabRoot";
import { selectCapitalPlacements } from "#src/services/genshinAssets/world/selectCapitalPlacements";
import { selectCityAreasInView } from "#src/services/genshinAssets/world/selectCityAreasInView";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A region's open world block derived from its capital the way Windrise's is laid out, with no hand step.
// The tiles its view and its architecture radius cover are read, with the StreamGen blob of every city area they reach.
// Those blobs are all read by path hash.
// The placements those select are read too: every one in view, and each architecture placement within the radius.
// Each prefab of them is rooted at the game object its name finds in the blocks that name its mesh.
// For a building, or a prefab no mesh is named exactly as, it is also rooted in the blocks that hold its prefab file
// (`readPrefabBlocks`).
// Failing that, it is rooted in any block dumped for the derivation.
// A game object's block need not index its own mesh.
// The 2x2 of terrain tiles its place stands in is read as well.
// A sub-area's place is its outline's centre, and its terrain is the tiles its outline reaches instead of the region's.
// Each step reads the game's own data: the asset index, the CAB map, the blobs and the game's LOD table.
// It also reads the community's path names, the ones the asset index's own names hash to, and the dumped layouts.
// So a region or a sub-area gives only its own place.
// It returns the block with the lines that report what did not resolve.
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
  const lines: string[] = [];
  // Each covered tile's blob and index are read, then those of every city area the view reaches.
  // They are found by the names their path hash and index name give.
  // A city area's blob holds the props and buildings the tiles do not.
  const tileNames = getCoveredTiles(place, ARCHITECTURE_VIEW_METRES).map(({ column, row }) =>
    getWorldTileName(column, row),
  );
  const cityCodes = selectCityAreasInView(await readCityAreas(), place).map(({ code }) => code);
  lines.push(
    `${cityCodes.length} city areas within ${ARCHITECTURE_VIEW_METRES} metres of the place${cityCodes.length > 0 ? `: ${cityCodes.join(", ")}` : ""}`,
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
  exportWorldStreams(streams, directory.world);
  // Each stream's placements, read from the blobs the export just wrote, and the names every prefab they draw is given.
  // A placement of a prefab grouped by level of detail carries no path hash.
  // So it takes its finest level's from the game's LOD table, the prefab it is rooted at.
  const prefabIdLodPathHashMap = await readLodPathHashes(directory.world);
  const recordedPlacements = await Promise.all(streams.map((stream) => readStreamPlacements(directory.world, stream)));
  const streamPlacements = recordedPlacements.map((placements) =>
    placements.map((placement) =>
      placement.pathHash ? placement : { ...placement, pathHash: prefabIdLodPathHashMap.get(placement.prefabId) ?? "" },
    ),
  );
  const lodPlacementCount = recordedPlacements
    .flat()
    .filter(({ pathHash, prefabId }) => !pathHash && prefabIdLodPathHashMap.has(prefabId)).length;
  lines.push(`${lodPlacementCount} placements named by their finest level in the game's LOD table`);
  // Each path hash the community's index leaves unnamed is named in the same run.
  // The names come from hashing the asset index's own prefab names.
  // So no step after the extraction is owed before its prefabs are named.
  const pathNames = await readAssetPathNames();
  const unnamedKeys = new Set(
    streamPlacements
      .flat()
      .flatMap(({ pathHash }) => (pathHash ? [getPathHashKey(pathHash)] : []))
      .filter((key) => !pathNames.has(key)),
  );
  const derivedPathNames = await readDerivedPathNames(unnamedKeys);
  for (const [key, path] of derivedPathNames) pathNames.set(key, path);
  lines.push(
    `${derivedPathNames.size} of ${unnamedKeys.size} path hashes past the community's index named by their folders`,
  );
  const streamPrefabNames = getPrefabNames(streamPlacements.flat(), pathNames);
  // A prefab no path names is left out of the world, so it is counted here, with the placements it draws in the view
  const unnamedPlacements = streamPlacements.flat().filter(({ prefabId }) => !streamPrefabNames.has(prefabId));
  const unnamedPrefabIds = new Set(unnamedPlacements.map(({ prefabId }) => prefabId));
  const unhashedCount = unnamedPlacements.filter(({ pathHash }) => !pathHash).length;
  lines.push(
    `${unnamedPrefabIds.size} prefabs named by no path (${unnamedPlacements.length} placements, ${unhashedCount} with no path hash): ${[...unnamedPrefabIds].join(", ")}`,
  );
  // The placements the capital keeps, and the prefabs of those alone are rooted
  const viewPlacements = streamPlacements.map((placements) =>
    selectCapitalPlacements(placements, streamPrefabNames, place),
  );
  const prefabNames = getPrefabNames(viewPlacements.flat(), pathNames);
  // The blocks each prefab's game object may stand in are dumped, so its game objects can be found in them.
  // They are found through the meshes of its name.
  // An animator or a material named as a prefab can lie in a block of hundreds of thousands of layout files.
  // For example, Inazuma City's `00/15424869` and `00/02666572` are such blocks.
  const indexedNames = new Set(prefabNames.values());
  const prefabMeshes = namePrefabMeshes(
    await readIndexedAssets(({ type }) => type === AssetType.Mesh, GENSHIN_ANIMESTUDIO_OPTIONS),
    indexedNames,
  );
  // A prefab that draws no mesh of its own name, as a tree draws its bark and leaves, is found as a building is
  const meshNames = new Set(prefabMeshes.map(({ meshName }) => meshName));
  const nameBlocksMap = await readPrefabBlocks(
    prefabMeshes,
    cabMap,
    ({ name }) => checkIsArchitectureName(name) || !meshNames.has(name),
  );
  const dumpedBlocks = [...new Set([...nameBlocksMap.values()].flat())];
  const meshBlocks = new Set(prefabMeshes.map(({ block }) => block));
  lines.push(
    `${dumpedBlocks.length} blocks dumped for the prefabs' game objects, ${dumpedBlocks.filter((block) => !meshBlocks.has(block)).length} of them for a prefab file alone`,
  );
  await dumpLayouts(dumpedBlocks);
  const namedObjectsMap = await readNamedObjects(directory.layout, indexedNames);
  const prefabIdRootMap = new Map<number, AssetRoot>();
  const unrootedNames = new Set<string>();
  for (const [prefabId, name] of prefabNames) {
    // A name's game object is looked for first in the blocks indexing its mesh.
    // For a building, or a prefab no mesh is named exactly as, it is also looked for in those holding its prefab file.
    // Then it is looked for in every dumped block.
    // The index may name a prefab's mesh in a block its game object does not stand in.
    const namedObjects = namedObjectsMap.get(name) ?? [];
    const indexedRoot = resolvePrefabRoot(name, nameBlocksMap.get(name) ?? [], namedObjects);
    const root = indexedRoot ?? resolvePrefabRoot(name, dumpedBlocks, namedObjects);
    if (root) prefabIdRootMap.set(prefabId, root);
    else unrootedNames.add(name);
  }
  const streamsWithPrefabs = streams.map(({ blob, index }, streamIndex) => ({
    blob,
    index,
    prefabs: [...new Set(viewPlacements[streamIndex]?.map(({ prefabId }) => prefabId))].flatMap((prefabId) => {
      const prefab = prefabIdRootMap.get(prefabId);
      return prefab ? [{ prefab, prefabId }] : [];
    }),
  }));
  // The terrain tiles the place's 2x2 and every area outline reach, each TerrainData found in the blocks naming a tile
  const capitalTile = { column: Math.floor(place.x / TERRAIN_TILE_SIZE), row: Math.floor(place.z / TERRAIN_TILE_SIZE) };
  const groundPieceAreas = subarea ? [subarea] : await readGroundPieceAreas(component);
  const worldOrigin = await readWorldOrigin(component);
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
    `${prefabIdRootMap.size} of ${prefabNames.size} named prefabs rooted${unrootedNames.size > 0 ? `, unrooted: ${[...unrootedNames].join(", ")}` : ""}`,
  );
  return {
    lines,
    world: { origin: windriseWorld.origin, points: [], regionLandmarks: [], streams: streamsWithPrefabs, terrainTiles },
  };
};
