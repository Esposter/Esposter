import type { ProposalTask } from "#src/models/fleet/ProposalTask";

// The blockers a task's waits markers name, each as the reports show it, `<change> task <n>`, in the order written
export const getTaskBlockers = ({ blockers }: ProposalTask): string[] =>
  blockers.map(({ change, task }) => `${change} task ${task}`);
