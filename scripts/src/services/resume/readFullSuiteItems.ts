import type { CiCompletedRun } from "#src/models/ci/CiCompletedRun";
import type { FullSuiteRun } from "#src/models/ci/FullSuiteRun";
import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { CI_WORKFLOW_FILE, FAILED_JOB_CONCLUSIONS } from "#src/services/ci/constants";
import { getErrorLines } from "#src/services/ci/getErrorLines";
import { readFailedJobLog } from "#src/services/ci/readFailedJobLog";
import { FULL_SUITE_RUN_FIELDS, FULL_SUITE_RUNS } from "#src/services/resume/constants";
import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";

const FAIL_LINE_REGEX = /\bFAIL\b/u;
// The newest scheduled run on the default branch and the newest dispatched one on the queue branch,
// Whose newer one the row reads
export const readFullSuiteItems = async (): Promise<ResumeItem[]> => {
  const runs = (
    await Promise.all(
      FULL_SUITE_RUNS.map(async ({ branch, event }) =>
        parseMachineJson<FullSuiteRun[]>(
          await runToolAsync("gh", [
            "run",
            "list",
            "--workflow",
            CI_WORKFLOW_FILE,
            "--branch",
            branch,
            "--event",
            event,
            "--limit",
            "1",
            "--json",
            FULL_SUITE_RUN_FIELDS,
          ]),
        ),
      ),
    )
  ).flat();
  return getFullSuiteItems(runs, async ({ databaseId }) => {
    const { jobs } = parseMachineJson<CiCompletedRun>(
      await runToolAsync("gh", ["run", "view", String(databaseId), "--json", "conclusion,jobs"]),
    );
    const logs = await Promise.all(
      jobs
        .filter(({ conclusion }) => FAILED_JOB_CONCLUSIONS.includes(conclusion))
        .map(({ databaseId: jobId }) => readFailedJobLog(String(jobId))),
    );
    return logs.flatMap((log) => getErrorLines(log).filter((line) => FAIL_LINE_REGEX.test(line)));
  });
};
