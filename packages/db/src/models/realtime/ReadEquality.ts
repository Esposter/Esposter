import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

// A pair of keys the walk finds equal in every row both sit in: the two sides of a join, an `in` subquery's selected
// Column, and a reference to a derived table's column with the source column it selects
export interface ReadEquality {
  left: ReadSetKey;
  right: ReadSetKey;
}
