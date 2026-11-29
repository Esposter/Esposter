import type { ReadSetFilter } from "#src/models/realtime/ReadSetFilter";
import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";
import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";
import type { ReadSetOccurrence } from "#src/models/realtime/ReadSetOccurrence";
import type { ReadSetScope } from "#src/models/realtime/ReadSetScope";

export interface ReadSet {
  // The columns a read filters on, other than by a scope equality or a join: a row the filter removes can come back, so
  // A table filtered this way is read whole, unless the filter sits in a left join's ON clause on the table the join
  // Brings
  filters: ReadSetFilter[];
  joins: ReadSetJoin[];
  // The statement levels a read holds: the statement it awaited and each statement nested in it, read apart
  levels: ReadSetLevel[];
  occurrences: ReadSetOccurrence[];
  scopes: ReadSetScope[];
  // Every table the levels name, each once
  tables: string[];
}
