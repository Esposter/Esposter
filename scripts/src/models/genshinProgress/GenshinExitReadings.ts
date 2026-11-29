import type { ParityApproval } from "#src/models/genshinParity/shared/ParityApproval";
import type { GenshinLockKeys } from "#src/models/genshinProgress/GenshinLockKeys";

// Everything the exit checks read, each source read once: every reference's bar, the mean each committed score holds,
// The passes report of each region's component, the keys the lock holds and the keys the world's key list names
export interface GenshinExitReadings {
  folderPassReportMap: Map<string, string>;
  lockKeys: GenshinLockKeys;
  parityIdApprovalMap: Map<string, ParityApproval>;
  parityIdMeanMap: Map<string, number>;
  requiredKeys: GenshinLockKeys;
}
