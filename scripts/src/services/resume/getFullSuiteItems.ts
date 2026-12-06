import type { FullSuiteRun } from "#src/models/ci/FullSuiteRun";
import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { FAILED_JOB_CONCLUSIONS } from "#src/services/ci/constants";
import { FULL_SUITE_ACTION } from "#src/services/resume/constants";

// The newest full-suite run decides the row: red lists its failed files, anything else, a run still going and a
// Cancelled one included, is no leftover. A later green run clears an earlier red one by being the newest
export const getFullSuiteItems = async (
  runs: readonly FullSuiteRun[],
  readFailedLines: (run: FullSuiteRun) => Promise<string[]>,
): Promise<ResumeItem[]> => {
  const newest = runs.toSorted((first, second) => second.createdAt.localeCompare(first.createdAt)).at(0);
  if (newest?.status !== "completed" || !FAILED_JOB_CONCLUSIONS.includes(newest.conclusion)) return [];
  const failedLines = await readFailedLines(newest);
  return [
    { action: FULL_SUITE_ACTION, text: `the newest full-suite run is red: ${newest.url}` },
    ...failedLines.map((text) => ({ action: "", text })),
  ];
};
