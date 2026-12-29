import type { ExportedMaterial } from "#src/models/genshinAssets/shared/ExportedMaterial";
import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportCubeMaps } from "#src/services/genshinAssets/cubeMaps/exportCubeMaps";
import { CAB_MAP_PATH, GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { reviveSourcePathId } from "#src/services/genshinAssets/shared/reviveSourcePathId";
import { toMaterialTextures } from "#src/services/genshinAssets/shared/toMaterialTextures";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Every cube map the exported materials of an assets folder are seen through, beside them there, each once. The asset
// Index lists no cube map, so each is reached from its material: the file the index finds the material in names, by the
// CAB map, the files its pointers reach
export const exportMaterialCubeMaps = async (assets: string): Promise<number> => {
  const cabMap = parseCabMap(await readFile(CAB_MAP_PATH));
  const fileKeyNameMap = new Map(Array.from(cabMap, ([name, entry]) => [toFileKey(entry), name]));
  const materials = await readIndexedAssets(
    ({ name, type }) => type === AssetType.Material && existsSync(join(assets, AssetType.Material, `${name}.json`)),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const cubes = await Promise.all(
    materials.map(async (material): Promise<ResolvedObject | undefined> => {
      const exported = parseMachineJson<ExportedMaterial>(
        await readFile(join(assets, AssetType.Material, `${material.name}.json`), "utf8"),
        reviveSourcePathId,
      );
      const slot = toMaterialTextures(exported.m_SavedProperties.m_TexEnvs)[CrystalShaderProperty.CubeMap];
      const file = fileKeyNameMap.get(toFileKey(material));
      return slot && file ? resolveObjectPointer(cabMap, file, slot) : undefined;
    }),
  );
  const pathIdCubeMap = new Map(cubes.flatMap((cube) => (cube ? [[cube.pathId, cube] as const] : [])));
  await exportCubeMaps([...pathIdCubeMap.values()], join(assets, AssetType.Cubemap));
  return pathIdCubeMap.size;
};
