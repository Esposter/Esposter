import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { readCiRuns } from "#src/services/ci/readCiRuns";
import { FULL_SUITE_EVENTS, FULL_SUITE_WORKFLOWS } from "#src/services/resume/constants";
import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { QUEUE_BRANCH } from "#src/services/shared/constants";

// The queue branch is the default branch, so the nightly schedule runs on it as a dispatch of it does
export const readFullSuiteItems = async (): Promise<ResumeItem[]> => {
  const items = await Promise.all(
    FULL_SUITE_WORKFLOWS.map(async (workflow) => {
      const runs = await Promise.all(
        FULL_SUITE_EVENTS.map((event) =>
          readCiRuns(["--workflow", workflow.file, "--branch", QUEUE_BRANCH, "--event", event, "--limit", "1"]),
        ),
      );
      return getFullSuiteItems(runs.flat(), workflow);
    }),
  );
  return items.flat();
};
