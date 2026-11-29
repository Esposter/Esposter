// One task of a change's tasks.md: its number, whether its checkbox is ticked, and the phase it holds, its marker's or
// Else its change's, absent when neither names one. A `[waits: <change> task <n>]` marker names the task it waits on;
// `blockerChange` and `blockerTask` are empty when it names none
export interface ProposalTask {
  blockerChange: string;
  blockerTask: string;
  isDone: boolean;
  number: string;
  phase?: number | undefined;
}
