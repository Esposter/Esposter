import type { FleetEntryKind } from "#src/models/fleet/FleetEntryKind";

// One unit of work the fleet may take: a compute-queue item or an open proposal unit. `touches` is the set of paths it
// Writes, which no live claim may overlap, and `needs` the capabilities a machine must hold to take it. `lane` is the
// Queue item's lane tag (`page`, `cpu`), empty for a unit, which has none. `line` is the compute page line a queue item
// Is read from, quoted whole in its brief, empty for a unit. `waiting` is the blocker a unit names while it
// Cannot be built yet, empty when it can; a waiting entry is never taken. `phase` is the Genshin phase it holds:
// A queue item's from its page's row, a unit's from its change's lowest open task with no waits marker, absent if none
export interface FleetEntry {
  area: string;
  id: string;
  kind: FleetEntryKind;
  lane: string;
  line: string;
  needs: string[];
  phase?: number | undefined;
  touches: string[];
  waiting: string;
}
