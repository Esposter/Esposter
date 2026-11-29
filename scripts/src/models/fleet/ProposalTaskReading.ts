import type { ProposalTask } from "#src/models/fleet/ProposalTask";

// A change's tasks, and the phase it is picked at: the lowest among its open tasks that carry no waits marker, absent
// When none is open or none holds a phase
export interface ProposalTaskReading {
  pickPhase?: number | undefined;
  tasks: ProposalTask[];
}
