import type { ProposalTask } from "#src/models/fleet/ProposalTask";

import { getTaskBlocker } from "#src/services/fleet/getTaskBlocker";

// A change's blocker as the fleet reads it: its whole-change `x-waiting` when it names one, else the blockers of its
// Open tasks when every one of them waits on a marker, joined, and empty when a task is free or none is open
export const getProposalWaiting = (waiting: string, tasks: ProposalTask[]): string => {
  if (waiting) return waiting;
  const openTasks = tasks.filter(({ isDone }) => !isDone);
  const isEveryOpenTaskWaiting = openTasks.length > 0 && openTasks.every(({ blockerChange }) => blockerChange);
  const blockers = openTasks.map((task) => getTaskBlocker(task));
  return isEveryOpenTaskWaiting ? [...new Set(blockers)].join("; ") : "";
};
