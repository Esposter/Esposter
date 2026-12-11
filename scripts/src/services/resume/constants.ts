import type { FullSuiteWorkflow } from "#src/models/resume/FullSuiteWorkflow";

import { CI_WORKFLOW_FILE, NIGHTLY_WORKFLOW_FILE } from "#src/services/ci/constants";

// A pending path is grouped by this many leading path segments
export const TREE_GROUP_SEGMENT_COUNT = 2;
export const TREE_ACTION = "finish, commit or record each; never discard";
export const QUEUE_PUSH_ACTION = "pnpm ai:land";
export const UNPUSHED_ACTION = "push it to origin, or record what it holds before it is deleted or removed";
export const STALE_CLAIM_ACTION = "resume it from its handoff, or release with --miss naming what is left";
export const HOLD_DIED_ACTION = "hold died";
export const DELETE_PID_FILE_ACTION = "delete the pid file";
export const WATCHER_ACTION =
  "pnpm ai:machine:watch, or start a session with the genshin-mods plugin, whose pulse mod starts it";
export const WATCHER_MISSING_TEXT = "machine watcher not running";
// The events of a run that tests every file
export const FULL_SUITE_EVENTS: readonly string[] = ["schedule", "workflow_dispatch"];
// The workflows whose newest scheduled or dispatched run is a row of the full suite
export const FULL_SUITE_WORKFLOWS: readonly FullSuiteWorkflow[] = [
  { file: CI_WORKFLOW_FILE, red: "a run of every test file is red" },
  { file: NIGHTLY_WORKFLOW_FILE, red: "a run of the browser suites or the benches is red" },
];
