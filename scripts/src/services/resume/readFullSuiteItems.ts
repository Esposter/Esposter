import type { CiRun } from "#src/models/ci/CiRun";
import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { CI_RUN_FIELDS, CI_WORKFLOW_FILE } from "#src/services/ci/constants";
import { FULL_SUITE_EVENTS } from "#src/services/resume/constants";
import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { QUEUE_BRANCH } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";

// The queue branch is the default branch, so the nightly schedule runs on it as a dispatch of it does
export const readFullSuiteItems = async (): Promise<ResumeItem[]> => {
  const runs = await Promise.all(
    FULL_SUITE_EVENTS.map(async (event) =>
      parseMachineJson<CiRun[]>(
        await runToolAsync("gh", [
          "run",
          "list",
          "--workflow",
          CI_WORKFLOW_FILE,
          "--branch",
          QUEUE_BRANCH,
          "--event",
          event,
          "--limit",
          "1",
          "--json",
          CI_RUN_FIELDS,
        ]),
      ),
    ),
  );
  return getFullSuiteItems(runs.flat());
};
