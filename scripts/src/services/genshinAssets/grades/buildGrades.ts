import type { HostedAssetPublication } from "#src/models/hostedAssets/HostedAssetPublication";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readTexture } from "#src/services/genshinAssets/fit/readTexture";
import {
  GRADE_TABLE_NAME_REGEX,
  GradeIdProfileNameMap,
  GRADES_DIRECTORY,
} from "#src/services/genshinAssets/grades/constants";
import { findProfileTable } from "#src/services/genshinAssets/grades/findProfileTable";
import { fitGradeColors } from "#src/services/genshinAssets/grades/fitGradeColors";
import { GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { exportBlockByName } from "#src/services/genshinAssets/shared/exportBlockByName";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameDataset, GradeId } from "genshin-world/definitions";
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// Every grade a sky of the world is shown through, each read from the installed game: its environment profile raw, the
// Table that profile names, and the cube fitted to it. A profile the index lacks or that names no table is refused,
// Since a sky would then be shown through none
export const buildGrades = async (): Promise<{ notes: string[]; publication: HostedAssetPublication }> => {
  const profileNames = new Set(Object.values(GradeIdProfileNameMap));
  const assets = await readIndexedAssets(
    ({ name, type }) =>
      (type === AssetType.MonoBehaviour && profileNames.has(name)) ||
      (type === AssetType.Texture2D && GRADE_TABLE_NAME_REGEX.test(name)),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const pathIdTableMap = new Map(
    assets.flatMap((asset) => (asset.type === AssetType.Texture2D ? [[asset.pathId, asset] as const] : [])),
  );
  await rm(GRADES_DIRECTORY, { force: true, recursive: true });
  await mkdir(GRADES_DIRECTORY, { recursive: true });
  const grades = await Promise.all(
    Object.values(GradeId).map(async (gradeId) => {
      const profileName = GradeIdProfileNameMap[gradeId];
      const profile = assets.find(({ name }) => name === profileName);
      if (!profile) throw new InvalidOperationError(Operation.Read, profileName, "is in no indexed block");
      exportBlockByName(
        profile.block,
        AssetType.MonoBehaviour,
        [profileName],
        GRADES_DIRECTORY,
        AnimeStudioExportType.Raw,
      );
      const table = findProfileTable(await readFile(join(GRADES_DIRECTORY, `${profileName}.dat`)), pathIdTableMap);
      if (!table) throw new InvalidOperationError(Operation.Read, profileName, "names no grading table");
      exportBlockByName(table.block, AssetType.Texture2D, [table.name], GRADES_DIRECTORY);
      const colors = fitGradeColors(await readTexture(join(GRADES_DIRECTORY, `${table.name}.png`)));
      return {
        colors,
        key: `${GameDataset.Grades}/${gradeId}`,
        note: `${gradeId}: ${profileName} grades by ${table.name}`,
      };
    }),
  );
  return {
    notes: grades.map(({ note }) => note),
    publication: { indexes: {}, objects: Object.fromEntries(grades.map(({ colors, key }) => [key, colors])) },
  };
};
