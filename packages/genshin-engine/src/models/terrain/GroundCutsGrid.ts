// How far a ground is lowered at every node of the rectangle its cuts lie in, row by row from its first column and row,
// The nodes this many metres apart. One flat array, so a worker is handed it in one copy and a node is read by its
// Place
export interface GroundCutsGrid {
  column: number;
  columnCount: number;
  depths: Float32Array;
  row: number;
  spacing: number;
}
