import type { ProposalTask } from "#src/models/fleet/ProposalTask";

// The blocker a task's waits marker names, as the reports show it, `<change> task <n>`, or empty when it names none
export const getTaskBlocker = ({ blockerChange, blockerTask }: ProposalTask): string =>
  blockerChange ? `${blockerChange} task ${blockerTask}` : "";
