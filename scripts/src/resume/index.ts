import { readClaimedRefs } from "#src/services/fleet/readClaimedRefs";
import { formatResumeRows } from "#src/services/resume/formatResumeRows";
import { getHoldItems } from "#src/services/resume/getHoldItems";
import { readClaimItems } from "#src/services/resume/readClaimItems";
import { readFullSuiteItems } from "#src/services/resume/readFullSuiteItems";
import { readHoldFiles } from "#src/services/resume/readHoldFiles";
import { readPluginItems } from "#src/services/resume/readPluginItems";
import { readQueueItems } from "#src/services/resume/readQueueItems";
import { readResumeRow } from "#src/services/resume/readResumeRow";
import { readTreeItems } from "#src/services/resume/readTreeItems";
import { readUnpushedItems } from "#src/services/resume/readUnpushedItems";
import { readWatcherItems } from "#src/services/resume/readWatcherItems";
import { readWorktreeItems } from "#src/services/resume/readWorktreeItems";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { REMOTE_NAME } from "#src/services/shared/constants";
import { runCommand } from "#src/services/timing/runCommand";
import { getResult } from "@esposter/shared";
import { defineCommand } from "citty";

// `pnpm ai:resume` — what this machine still owes, one row per check, each with its action (the resuming skill). The
// Rows that spawn git or gh start first, so the synchronous fleet reads run while they are in flight
await runCommand(
  defineCommand({
    meta: {
      description: "Print this machine's leftovers, each with its action; exits 1 when any needs one",
      name: "resume",
    },
    run: async () => {
      // One fetch of origin serves the rows that read it, so two fetches never race on the same refs
      const fetchingOrigin = runToolAsync("git", ["fetch", "--quiet", REMOTE_NAME]);
      const tree = readResumeRow("tree", readTreeItems);
      const queue = readResumeRow("queue", async () => {
        await fetchingOrigin;
        return readQueueItems();
      });
      const worktrees = readResumeRow("worktrees", readWorktreeItems);
      const unpushed = readResumeRow("unpushed", async () => {
        await fetchingOrigin;
        return readUnpushedItems();
      });
      const claimedRefs = getResult(() => readClaimedRefs());
      const requireClaimedRefs = () =>
        claimedRefs.match(
          (claimedRefMap) => claimedRefMap,
          (error) => {
            throw error;
          },
        );
      const rows = await Promise.all([
        tree,
        queue,
        worktrees,
        unpushed,
        readResumeRow("claims", () => readClaimItems(requireClaimedRefs())),
        readResumeRow("holds", () => getHoldItems(readHoldFiles(), requireClaimedRefs())),
        readResumeRow("plugins", readPluginItems),
        readResumeRow("watcher", readWatcherItems),
        readResumeRow("full suite", readFullSuiteItems),
      ]);
      for (const line of formatResumeRows(rows)) console.info(line);
      if (rows.some(({ error, items }) => Boolean(error || items.some(({ action }) => Boolean(action)))))
        process.exitCode = 1;
    },
  }),
);
