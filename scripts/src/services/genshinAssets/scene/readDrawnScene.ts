import type { DrawnScene } from "#src/models/genshinAssets/scene/DrawnScene";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { applyPlacementValues } from "#src/services/genshinAssets/scene/applyPlacementValues";
import { checkIsStreamedMesh } from "#src/services/genshinAssets/shared/checkIsStreamedMesh";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { nameMeshPlacements } from "#src/services/genshinAssets/shared/nameMeshPlacements";
import { readAssetNames } from "#src/services/genshinAssets/shared/readAssetNames";
import { readComponentMaterials } from "#src/services/genshinAssets/shared/readComponentMaterials";
import { readComponentPlacements } from "#src/services/genshinAssets/shared/readComponentPlacements";
import { selectFinestLevels } from "#src/services/genshinAssets/shared/selectFinestLevels";
import { getOrCreate } from "@esposter/shared";
import { existsSync } from "node:fs";
import { join } from "node:path";

// What a render draws of a component's exports, under the component's roots or the ones given, every spawn's copies
// Laid out too, and each placement in the values the world sets it in
export const readDrawnScene = async (
  component: DerivedAssetComponent,
  roots?: readonly string[],
): Promise<DrawnScene> => {
  const { assets } = getComponentDirectory(component);
  const checkHasFile = (type: AssetType, name: string, extension: string): boolean =>
    existsSync(join(assets, type, `${name}.${extension}`));
  const [placements, materials] = await Promise.all([
    readComponentPlacements(component, { isCopied: true, roots }),
    readComponentMaterials(component),
  ]);
  // A mesh a placement names by path ID (a skinned mesh in another file) is named through the asset index first
  await nameMeshPlacements(placements);
  // A mesh is looked for on disk once, however many placements draw it
  const meshHasFileMap = new Map<string, boolean>();
  const checkHasMesh = (mesh: string): boolean =>
    getOrCreate(meshHasFileMap, mesh, () => checkHasFile(AssetType.Mesh, mesh, "obj"));
  const streamed = placements.map((placement) =>
    checkIsStreamedMesh(placement.name, placement.mesh) && checkHasMesh(placement.name)
      ? { ...placement, mesh: placement.name }
      : placement,
  );
  const drawn = selectFinestLevels(streamed, checkHasMesh);
  const pathIdNameMap = await readAssetNames(
    new Set([
      ...drawn.flatMap((placement) => placement.materials),
      ...materials.flatMap(({ shaderPathId, textures }) => [
        shaderPathId,
        ...Object.values(textures).map(({ pathId }) => pathId),
      ]),
    ]),
  );
  return applyPlacementValues({
    materials: Object.fromEntries(
      materials.map(({ colors, floats, keywords, name, shaderPathId, textures }) => [
        name,
        {
          colors,
          floats,
          keywords,
          name,
          shader: pathIdNameMap.get(shaderPathId) ?? "",
          textures: Object.fromEntries(
            Object.entries(textures).flatMap(([slot, { offset, pathId, scale }]) => {
              // A cube map is in no index, so its export is named by its path ID
              if (checkHasFile(AssetType.Cubemap, pathId, "png")) return [[slot, { name: pathId, offset, scale }]];
              const textureName = pathIdNameMap.get(pathId) ?? "";
              return checkHasFile(AssetType.Texture2D, textureName, "png")
                ? [[slot, { name: textureName, offset, scale }]]
                : [];
            }),
          ),
        },
      ]),
    ),
    placements: drawn.map((placement) => ({
      ...placement,
      materials: placement.materials.map((pathId) => pathIdNameMap.get(pathId) ?? pathId),
    })),
  });
};
