import type { GenshinArea } from "#src/models/genshinProgress/GenshinArea";
import type { GenshinExitReadings } from "#src/models/genshinProgress/GenshinExitReadings";

import { ComputeKind } from "#src/models/fleet/ComputeKind";
import { GAME_DATA_KEYS_PATH } from "#src/services/gameData/constants";
import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { checkIsDerivedAssetComponent } from "#src/services/genshinAssets/shared/checkIsDerivedAssetComponent";
import { getReportMeans } from "#src/services/genshinParity/fixtures/getReportMeans";
import { getParityPassesPath } from "#src/services/genshinParity/passes/getParityPassesPath";
import { DEFAULT_APPROVAL, PARITY_SCORES_PATH } from "#src/services/genshinParity/reference/constants";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { parseGameDataKeyList } from "#src/services/genshinProgress/parseGameDataKeyList";
import { readReport } from "#src/services/genshinProgress/readReport";
import { readFile } from "node:fs/promises";

// Every reading the exit checks take, each read once off the working tree: the committed scores, every reference's bar,
// The passes report of each region whose folder names a component, and the lock beside the key list the world reads
export const readGenshinExitReadings = async (areas: readonly GenshinArea[]): Promise<GenshinExitReadings> => {
  const [lock, scoresReport, keyList] = await Promise.all([
    readGameDataLock(),
    readReport(PARITY_SCORES_PATH),
    readFile(GAME_DATA_KEYS_PATH, "utf8"),
  ]);
  const regionComponents = areas
    .filter(({ kind }) => kind === ComputeKind.Region)
    .map(({ folder }) => folder)
    .filter((folder) => checkIsDerivedAssetComponent(folder));
  const passReports = await Promise.all(
    regionComponents.map(async (component) => [component, await readReport(getParityPassesPath(component))] as const),
  );
  return {
    folderPassReportMap: new Map(passReports),
    lockKeys: { indexes: Object.keys(lock.indexes), objects: Object.keys(lock.objects) },
    parityIdApprovalMap: new Map(
      Object.entries(ParityReferenceMap).map(([id, { approval }]) => [id, approval ?? DEFAULT_APPROVAL] as const),
    ),
    parityIdMeanMap: getReportMeans(scoresReport),
    requiredKeys: parseGameDataKeyList(keyList),
  };
};
