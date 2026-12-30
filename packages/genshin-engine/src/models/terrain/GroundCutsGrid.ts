// How far a ground is lowered at every node of the rectangle its cuts lie in, row by row from its first column and row,
// The nodes this many metres apart, each depth a count of steps (`GROUND_CUT_STEPS_PER_METRE`). One flat array, so a
// Worker is handed it in one copy and a node is read by its place
export interface GroundCutsGrid {
  column: number;
  columnCount: number;
  depths: Uint16Array;
  row: number;
  spacing: number;
}
