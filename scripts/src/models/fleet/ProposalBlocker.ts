// The task a `[waits: <change> task <n>]` marker names: its change, and its number in that change's tasks.md
export interface ProposalBlocker {
  change: string;
  task: string;
}
