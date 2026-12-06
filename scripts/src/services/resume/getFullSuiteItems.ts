import type { CiRun } from "#src/models/ci/CiRun";
import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { CI_WORKFLOW_FILE, FAILED_JOB_CONCLUSIONS } from "#src/services/ci/constants";
import { QUEUE_BRANCH } from "#src/services/shared/constants";

// The newest run of every file decides the row, so a later green run clears an earlier red one. A run still going has
// No conclusion yet and a cancelled one is no verdict, so neither is a leftover
export const getFullSuiteItems = (runs: readonly CiRun[]): ResumeItem[] => {
  const newest = runs.toSorted((firstRun, secondRun) => secondRun.createdAt.localeCompare(firstRun.createdAt)).at(0);
  if (!newest || !FAILED_JOB_CONCLUSIONS.includes(newest.conclusion)) return [];
  return [
    {
      action: `fix on ${QUEUE_BRANCH}, then gh workflow run ${CI_WORKFLOW_FILE} --ref ${QUEUE_BRANCH}`,
      text: `a run of every test file is red: gh run view ${newest.databaseId} --log-failed`,
    },
  ];
};
