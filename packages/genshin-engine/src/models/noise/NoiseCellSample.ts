// A sample's place across a cell: the share of the cell behind it, the share of the far corner in the blend there, and
// How fast that share grows
export interface NoiseCellSample {
  fade: number;
  fraction: number;
  slope: number;
}
