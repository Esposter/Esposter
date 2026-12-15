import type { CiRun } from "#src/models/ci/CiRun";

import { BRANCH_RUN_LIMIT } from "#src/services/ci/constants";
import { readCiRuns } from "#src/services/ci/readCiRuns";
import { QUEUE_BRANCH } from "#src/services/shared/constants";

export const readBranchRuns = async (): Promise<CiRun[]> =>
  readCiRuns(["--branch", QUEUE_BRANCH, "--limit", String(BRANCH_RUN_LIMIT)]);
