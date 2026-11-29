import type { ProposalTask } from "#src/models/fleet/ProposalTask";

import { BLOCKER_SEPARATOR } from "#src/services/fleet/constants";
import { getTaskBlockers } from "#src/services/fleet/getTaskBlockers";

// A change's blocker as the fleet reads it: its whole-change `x-waiting` when it names one, else the blockers of its
// Open tasks when every one of them waits on a marker, each named once and joined, and empty when a task is free or
// None is open
export const getProposalWaiting = (waiting: string, tasks: ProposalTask[]): string => {
  if (waiting) return waiting;
  const openTasks = tasks.filter(({ isDone }) => !isDone);
  const isEveryOpenTaskWaiting = openTasks.length > 0 && openTasks.every(({ blockers }) => blockers.length > 0);
  return isEveryOpenTaskWaiting
    ? [...new Set(openTasks.flatMap((task) => getTaskBlockers(task)))].join(BLOCKER_SEPARATOR)
    : "";
};
