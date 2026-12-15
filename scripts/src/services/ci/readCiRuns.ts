import type { CiRun } from "#src/models/ci/CiRun";

import { CI_RUN_FIELDS } from "#src/services/ci/constants";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";

// The runs `gh run list` reports for the selector, with the fields `CiRun` holds
export const readCiRuns = async (selector: readonly string[]): Promise<CiRun[]> =>
  parseMachineJson<CiRun[]>(await runToolAsync("gh", ["run", "list", ...selector, "--json", CI_RUN_FIELDS]));
