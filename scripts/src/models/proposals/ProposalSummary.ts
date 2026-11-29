import type { ProposalSignal } from "#src/models/proposals/ProposalSignal";

// One open proposal as the report sizes it
export interface ProposalSummary {
  // The ids of the open proposals its lead paragraph links, which have to ship first
  blockerIds: string[];
  // Whether it has a Key files table at all — a proposal without one cannot be sized and sorts last
  hasKeyFiles: boolean;
  id: string;
  keyFileCount: number;
  // The phase the change is picked at: the lowest among its open tasks that carry no waits marker, absent when none is
  // Open or none holds a phase
  phase?: number | undefined;
  signals: ProposalSignal[];
  // The blocker the fleet reads on the change, empty when it is free: its whole-change `x-waiting`, or the blockers of
  // Its open tasks when every one of them waits on a marker
  waiting: string;
}
