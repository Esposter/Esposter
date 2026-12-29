// A rectangle of a grid's cells that share a label, by its first cell and how many it spans each way
export interface LabelledCells<T> {
  column: number;
  depth: number;
  label: T;
  row: number;
  width: number;
}
