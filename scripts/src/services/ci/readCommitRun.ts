/* oxlint-disable sequential-loops/no-await-in-loop -- Retry: a read is taken again only because the one before it found
   no run yet, and the run is created after the push with no event to wait on */
import type { CiRun } from "#src/models/ci/CiRun";

import { CI_RUN_FIELDS, CI_WORKFLOW_FILE, RUN_CREATION_ATTEMPTS, RUN_CREATION_WAIT } from "#src/services/ci/constants";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { setTimeout as sleep } from "node:timers/promises";

// Found by its commit, never by `--branch` with `--workflow`: GitHub's per-workflow branch filter answers with
// Weeks-old runs for `ai/queue` (the `running-checks` skill, "Watching the push's run")
export const readCommitRun = async (sha: string): Promise<CiRun | undefined> => {
  for (let attempt = 0; attempt < RUN_CREATION_ATTEMPTS; attempt++) {
    const [run] = parseMachineJson<CiRun[]>(
      await runToolAsync("gh", [
        "run",
        "list",
        "--commit",
        sha,
        "--workflow",
        CI_WORKFLOW_FILE,
        "--limit",
        "1",
        "--json",
        CI_RUN_FIELDS,
      ]),
    );
    if (run) return run;
    await sleep(RUN_CREATION_WAIT.total("milliseconds"));
  }
  return undefined;
};
