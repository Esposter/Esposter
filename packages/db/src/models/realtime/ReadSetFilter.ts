import type { FilterSite } from "#src/models/realtime/FilterSite";
import type { ReadSetColumn } from "#src/models/realtime/ReadSetColumn";

// A column a read tests by a condition other than a scope equality or a join, the clause the condition sits in, and the
// Occurrence of the table it tests, and the statement level it sits in: the alias or name the statement gives that
// Table where the condition reads it, and the level the walk opened for that condition
export interface ReadSetFilter extends ReadSetColumn {
  filterSite: FilterSite;
  level: number;
  occurrence: string;
}
