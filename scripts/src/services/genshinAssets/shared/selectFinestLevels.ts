import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";

import { parseLevelOfDetail } from "#src/services/genshinAssets/shared/parseLevelOfDetail";
import { toGroupKey } from "#src/services/genshinAssets/shared/toGroupKey";

// The placements a render draws: a scene places each level of an object's part together under one LOD group, so of
// Those levels only the finest with a mesh exported is kept, each object on its own: a far tower placed with its coarse
// Levels alone, or one coarse level standing on its own, is drawn at its finest, not dropped for another tower's finer
// One. A mesh with no levels is kept when it was exported
export const selectFinestLevels = (
  placements: readonly AssetPlacement[],
  checkHasMesh: (mesh: string) => boolean,
): AssetPlacement[] => {
  const groupLevelMap = new Map<string, number>();
  for (const { father, mesh } of placements) {
    const levelOfDetail = parseLevelOfDetail(mesh);
    if (!levelOfDetail || !checkHasMesh(mesh)) continue;
    const { level, part } = levelOfDetail;
    const key = toGroupKey(father, part);
    groupLevelMap.set(key, Math.min(level, groupLevelMap.get(key) ?? level));
  }
  return placements.filter(({ father, mesh }) => {
    if (!checkHasMesh(mesh)) return false;
    const levelOfDetail = parseLevelOfDetail(mesh);
    return !levelOfDetail || groupLevelMap.get(toGroupKey(father, levelOfDetail.part)) === levelOfDetail.level;
  });
};
