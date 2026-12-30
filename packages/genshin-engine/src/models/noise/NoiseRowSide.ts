// The four corners on one side of a cell across x, blended at a row's y and z: what the row's noise starts from on that
// Side, how far it leans a cell along x, and how fast each changes along y and z
export interface NoiseRowSide {
  base: number;
  baseY: number;
  baseZ: number;
  lean: number;
  leanY: number;
  leanZ: number;
}
