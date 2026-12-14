// What one file adds to the size of the unit holding it: its non-blank lines when it is code, which the line cap
// Bounds, and one data file otherwise, unless it is binary, which the data file cap bounds
export interface UnitSize {
  dataFiles: number;
  lines: number;
}
