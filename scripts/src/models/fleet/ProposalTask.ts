import type { ProposalBlocker } from "#src/models/fleet/ProposalBlocker";

// One task of a change's tasks.md: its number, whether its checkbox is ticked, and the phase it holds, its marker's or
// Else its change's, absent when neither names one. Each `[waits: <change> task <n>]` marker it carries names a task it
// Waits on, in the order they are written; `blockers` is empty when it names none
export interface ProposalTask {
  blockers: ProposalBlocker[];
  isDone: boolean;
  number: string;
  phase?: number | undefined;
}
