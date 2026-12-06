import { MAIN_BRANCH, QUEUE_BRANCH } from "#src/services/shared/constants";

// A pending path is grouped by this many leading path segments
export const TREE_GROUP_SEGMENT_COUNT = 2;
export const TREE_ACTION = "finish, commit or record each; never discard";
export const QUEUE_PUSH_ACTION = "pnpm ai:land";
export const STALE_CLAIM_ACTION = "resume it from its handoff, or release with --miss naming what is left";
export const HOLD_DIED_ACTION = "hold died";
export const DELETE_PID_FILE_ACTION = "delete the pid file";
export const WATCHER_ACTION =
  "pnpm ai:machine:watch, or start a session with the genshin-mods plugin, whose pulse mod starts it";
export const WATCHER_MISSING_TEXT = "machine watcher not running";
export const FULL_SUITE_ACTION =
  "fix the failed files on ai/queue, then gh workflow run CI.yaml --ref ai/queue and watch it pass";
// The runs that test every file: the nightly schedule, which GitHub starts on the default branch,
// And a dispatch on the queue branch
export const FULL_SUITE_RUNS: readonly { branch: string; event: string }[] = [
  { branch: MAIN_BRANCH, event: "schedule" },
  { branch: QUEUE_BRANCH, event: "workflow_dispatch" },
];
export const FULL_SUITE_RUN_FIELDS = "conclusion,createdAt,databaseId,status,url";
