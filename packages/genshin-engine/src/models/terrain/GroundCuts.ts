import type { GroundCutRun } from "#src/models/terrain/GroundCutRun";

// How far a ground is lowered beneath what is laid over it, at the nodes of a square grid with this many metres between
// Them. A node no run holds is not lowered
export interface GroundCuts {
  runs: GroundCutRun[];
  spacing: number;
}
