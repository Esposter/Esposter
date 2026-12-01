import type { ReadColumn } from "#src/models/realtime/ReadColumn";

export interface ReadReference {
  columns: ReadColumn[];
  // Whether the column is read through a derived table, whose own level names its table
  isThroughSubquery: boolean;
  length: number;
}
