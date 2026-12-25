import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Vector } from "#src/models/shared/Vector";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readGroundPieceAreas } from "#src/services/genshinAssets/fit/readGroundPieceAreas";
import {
  GENSHIN_ANIMESTUDIO_OPTIONS,
  WATER_CELL_HEIGHT,
  WATER_CELL_SIZE,
} from "#src/services/genshinAssets/shared/constants";
import { exportBlockByName } from "#src/services/genshinAssets/shared/exportBlockByName";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { getOutlineTiles } from "#src/services/genshinAssets/world/getOutlineTiles";
import { getWorldTileName } from "#src/services/genshinAssets/world/getWorldTileName";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { existsSync } from "node:fs";
import { readdir, readFile, rm } from "node:fs/promises";
import { basename, extname, join } from "node:path";

interface DumpedGameObject {
  m_Transform: { m_LocalPosition: { X: number; Y: number; Z: number } };
}

const WATER_NAME_PREFIX = "Stages_";
// A cell of water's name: its tile, its column, layer and row among the cells, and its number in the cell. The game
// Draws an event's water over its own while the event runs, so an event's is not the world's
const WATER_NAME_REGEX =
  /^Stages_(?<tile>BigWorld_-?\d+_-?\d+)_Combine_(?<column>-?\d+)_(?<layer>-?\d+)_(?<row>-?\d+)_WaterPlane(?!.*Festival).*_Vo$/u;
// The square a cell all of water is drawn as, which the game draws one shared mesh for
const FULL_CELL: SurfaceMesh = {
  faces: [
    [0, 2, 1],
    [0, 3, 2],
  ],
  vertices: [
    [-WATER_CELL_SIZE / 2, 0, -WATER_CELL_SIZE / 2],
    [WATER_CELL_SIZE / 2, 0, -WATER_CELL_SIZE / 2],
    [WATER_CELL_SIZE / 2, 0, WATER_CELL_SIZE / 2],
    [-WATER_CELL_SIZE / 2, 0, WATER_CELL_SIZE / 2],
  ],
};
// Every water mesh of the tiles a region's areas reach, in the world's own coordinates. Each is exported afresh from
// The install into the component's `water` folder: its game object, which holds where it stands from its cell's
// Centre, and its mesh, which a cell all of water has none of its own of
export const readWaterMeshes = async (component: DerivedAssetComponent): Promise<SurfaceMesh[]> => {
  const origin = await readWorldOrigin(component);
  const areas = await readGroundPieceAreas(component);
  const tiles = areas.flatMap(({ outline }) => getOutlineTiles(outline, origin));
  const tileNames = new Set(tiles.map(({ column, row }) => getWorldTileName(column, row)));
  const meshes = await readIndexedAssets(
    ({ name, type }) =>
      type === AssetType.Mesh &&
      name.startsWith(WATER_NAME_PREFIX) &&
      tileNames.has(WATER_NAME_REGEX.exec(name)?.groups?.tile ?? ""),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const cellsPerTile = [0, 1];
  const fullCellNames = tiles.flatMap(({ column, row }) =>
    cellsPerTile.flatMap((columnCell) =>
      cellsPerTile.map(
        (rowCell) =>
          `${WATER_NAME_PREFIX}${getWorldTileName(column, row)}_Combine_${column * 2 + columnCell}_0_${row * 2 + rowCell}_WaterPlane_1_Vo`,
      ),
    ),
  );
  const names = [...new Set([...meshes.map(({ name }) => name), ...fullCellNames])];
  const directory = join(getComponentDirectory(component).root, "water");
  await rm(directory, { force: true, recursive: true });
  for (const block of new Set(meshes.map((mesh) => mesh.block)))
    for (const [type, exportType] of [
      [AssetType.Mesh, AnimeStudioExportType.Convert],
      [AssetType.GameObject, AnimeStudioExportType.Json],
    ] as const)
      exportBlockByName(block, type, names, join(directory, type), exportType);
  // A block that yields none of the water's objects leaves its folder uncreated, which is a region with no water meshes
  const gameObjectDirectory = join(directory, AssetType.GameObject);
  if (!existsSync(gameObjectDirectory)) return [];
  const files = await readdir(gameObjectDirectory);
  return Promise.all(
    files.flatMap((file) => {
      const name = basename(file, extname(file));
      const cell = WATER_NAME_REGEX.exec(name)?.groups;
      return cell ? [readWaterMesh(directory, name, cell, origin)] : [];
    }),
  );
};

const readWaterMesh = async (
  directory: string,
  name: string,
  { column, layer, row }: Partial<Record<string, string>>,
  [originX, originY, originZ]: Readonly<Vector>,
): Promise<SurfaceMesh> => {
  const gameObject = await readFile(join(directory, AssetType.GameObject, `${name}.json`), "utf8");
  const { X, Y, Z } = parseMachineJson<DumpedGameObject>(gameObject).m_Transform.m_LocalPosition;
  const meshPath = join(directory, AssetType.Mesh, `${name}.obj`);
  const { faces, vertices } = existsSync(meshPath) ? await readObjMesh(meshPath) : FULL_CELL;
  const place: Vector = [
    (Number(column) + 0.5) * WATER_CELL_SIZE + X - originX,
    (Number(layer) + 0.5) * WATER_CELL_HEIGHT + Y - originY,
    (Number(row) + 0.5) * WATER_CELL_SIZE + Z - originZ,
  ];
  return { faces, vertices: vertices.map(([x, y, z]) => toRightHanded([x + place[0], y + place[1], z + place[2]])) };
};
