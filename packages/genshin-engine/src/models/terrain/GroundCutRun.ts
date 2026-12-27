// The metres a ground is lowered at neighbouring nodes of one row of its grid, from a first column on along x
export interface GroundCutRun {
  column: number;
  depths: number[];
  row: number;
}
