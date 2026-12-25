// An icon read down to a square grid, its rows from the top: which cells it paints, how many that is, and each cell's
// Colour, three channels in sRGB from zero to one
export interface IconGrid {
  cells: number;
  colours: Float32Array;
  covered: Uint8Array;
  coveredCount: number;
}
