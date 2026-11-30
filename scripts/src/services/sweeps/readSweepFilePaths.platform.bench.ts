import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// Every sweep check starts with this listing, so its cost is paid once per check. What it measures is the host's git
// And its worktree rather than this repo's code, at a cost of about a minute, so it is off once its numbers are
// Committed. Flip it on when the listing itself changes: set `IS_ENABLED`, run `pnpm bench` in this package, commit the
// Artifact, and flip it back. A narrow pathspec is cheaper than the whole tree, since the deleted check reads only the
// Directories the listing names, while the whole tree is dominated by git's walk of its untracked files
const IS_CI = Boolean(process.env.CI);
const IS_ENABLED = false;
const IS_BENCHABLE = IS_ENABLED && !IS_CI;

describe.skipIf(!IS_BENCHABLE)(readSweepFilePaths, () => {
  test("list the tracked and untracked files a pathspec matches", async ({ bench }) => {
    await bench.compare(
      bench("narrow pathspec", () => {
        readSweepFilePaths("**/Pulumi.*.yaml");
      }),
      bench("whole tree", () => {
        readSweepFilePaths(".");
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
