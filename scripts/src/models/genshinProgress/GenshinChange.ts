import type { ProposalTask } from "#src/models/fleet/ProposalTask";

// A Genshin change as the report counts it: its metadata's needs, its whole-change blocker, its phase, and its tasks,
// Each with its own phase and blocker
export interface GenshinChange {
  needs: string[];
  phase?: number | undefined;
  tasks: ProposalTask[];
  waiting: string;
}
