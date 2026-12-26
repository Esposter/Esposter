// A region's land read once at the middle of each cell of its relief, row by row: how high the ground stands over the
// Water there, negative under it, how steep it is in metres risen a metre, and how the light falls on it, 1 where it is
// Level
export interface ReliefCells {
  columns: number;
  heights: Float32Array;
  lights: Float32Array;
  rows: number;
  slopes: Float32Array;
}
