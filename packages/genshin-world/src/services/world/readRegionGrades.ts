import type { RegionId } from "#src/models/shared/RegionId";
import type { GradeId } from "#src/models/world/GradeId";

import { gradeRecordSchema } from "#src/models/world/gradeRecordSchema";
import { readGameData } from "#src/services/data/readGameData";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";
import { toGradeLut } from "#src/services/world/toGradeLut";

// The game's own grades a region's skies are shown through, its subareas' with its own, each as the cube the engine
// Blends. Every grade has its own record, which the key's type holds the publish to
export const readRegionGrades = async (
  gameDataBaseUrl: string,
  regionId: RegionId,
): Promise<ReadonlyMap<GradeId, Uint8Array>> => {
  const { subareaSkyMap, ...regionSky } = RegionIdSkyMap[regionId];
  const gradeIds = new Set(
    [regionSky, ...Object.values(subareaSkyMap ?? {})].flatMap((sky) =>
      typeof sky?.grade === "string" ? [sky.grade] : [],
    ),
  );
  return new Map(
    await Promise.all(
      Array.from(gradeIds, async (gradeId) => {
        const colors = await readGameData(gameDataBaseUrl, `grades/${gradeId}`, gradeRecordSchema);
        return [gradeId, toGradeLut(colors)] as const;
      }),
    ),
  );
};
