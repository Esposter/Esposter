// How far a piece of a mesh's surface lies from the loft fitted to it: its area, the loft's mean distance from it, and
// The share of it the loft misses
export interface LoftPieceError {
  area: number;
  distance: number;
  missShare: number;
}
