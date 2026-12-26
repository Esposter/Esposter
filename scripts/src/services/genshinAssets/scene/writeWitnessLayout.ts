import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SceneLayout } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readDrawnScene } from "#src/services/genshinAssets/scene/readDrawnScene";
import {
  GENSHIN_ASSETS_PRODUCER_PATHS,
  MAIN_TEXTURE_SLOT,
  TERRAIN_BASE_MAP_SUFFIX,
  TERRAIN_TILE_SIZE,
} from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { toRightHandedRotation } from "#src/services/genshinAssets/shared/toRightHandedRotation";
import { parseTerrainTileName } from "#src/services/genshinAssets/world/parseTerrainTileName";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readVouchedProvenance } from "#src/services/provenance/readVouchedProvenance";
import { writeStampedFiles } from "#src/services/provenance/writeStampedFiles";
import { encodeNonFiniteFloat, WITNESS_LAYOUT_FILE_NAME } from "genshin-world/sceneExport";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

// A component's arrangement as the exports lay it out, for the witness render: each part at its finest level, in
// Three's axes, with every material it draws with and each material's values and textures, all named by the files the
// Export holds, under the component's roots or the ones given. It is written beside the exports and never enters the
// Repository (openspec/specs/genshin/scene-derivation/design.md). Every part of the open world is set in one frame,
// With one origin shared by all of it: the Windrise oak's foot, the place `readWorldOrigin` reads. Each part's game
// Position is taken less that origin, and its z mirrored as `placeMapPoints` mirrors its points, so a camera solved on
// The witness is our scene's camera. Its terrain tiles sit at their corners, each drawn with its base map
export const writeWitnessLayout = async (
  component: DerivedAssetComponent,
  roots?: readonly string[],
): Promise<string> => {
  const directory = getComponentDirectory(component);
  // An export of another game version is refused before anything is written, since the stamp names the install's
  await readVouchedProvenance(directory.root, await readGameVersion());
  const checkHasFile = (type: AssetType, name: string, extension: string): boolean =>
    existsSync(join(directory.assets, type, `${name}.${extension}`));
  const world = await readWorldOptions(component);
  const [scene, [originX, originY, originZ]] = await Promise.all([
    readDrawnScene(component, roots),
    world ? readWorldOrigin(component) : [0, 0, 0],
  ]);
  const toWitness = ([x = 0, y = 0, z = 0]: readonly number[]): [number, number, number] =>
    toRightHanded([x - originX, y - originY, z - originZ]);
  const layout: SceneLayout = {
    materials: scene.materials,
    placements: scene.placements.map(({ materials, mesh, position, rotation, scale }) => ({
      materials,
      mesh,
      position: toWitness(position),
      rotation: toRightHandedRotation(rotation),
      scale,
    })),
  };
  const terrainTiles = (world?.terrainTiles ?? []).filter(({ name }) => checkHasFile(AssetType.Mesh, name, "obj"));
  for (const { name } of terrainTiles) {
    const { column, row } = parseTerrainTileName(name);
    const baseMap = `${name}${TERRAIN_BASE_MAP_SUFFIX}`;
    layout.materials[name] = {
      colors: {},
      floats: {},
      keywords: [],
      name,
      textures: checkHasFile(AssetType.Texture2D, baseMap, "png")
        ? { [MAIN_TEXTURE_SLOT]: { name: baseMap, offset: [0, 0], scale: [1, 1] } }
        : {},
    };
    layout.placements.push({
      materials: [name],
      mesh: name,
      position: toWitness([column * TERRAIN_TILE_SIZE, 0, row * TERRAIN_TILE_SIZE]),
      rotation: [0, 0, 0, 1],
      scale: [1, 1, 1],
    });
  }
  const path = join(directory.root, WITNESS_LAYOUT_FILE_NAME);
  await writeStampedFiles(
    [path],
    {
      command: roots ? `witness ${component} --roots ${roots.join(",")}` : `witness ${component}`,
      producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS,
    },
    () => writeFile(path, JSON.stringify(layout, encodeNonFiniteFloat)),
  );
  return path;
};
