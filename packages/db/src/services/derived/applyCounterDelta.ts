import type { SQL } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

import { sql } from "drizzle-orm";

// A counter's step, as the set entry of the write that moves it: `column + delta`, floored at `floor` when one is
// Given. The entry sits in the write's own set, an update or an upsert's conflict update, so the step never
// Names a version of its own. The entry is keyed by the Column's name, which the table wrapper keeps equal to the
// Key the set reads
export const applyCounterDelta = (column: SQLiteColumn, delta: number | SQL, floor?: number) => ({
  [column.name]: floor === undefined ? sql`${column} + ${delta}` : sql`MAX(${floor}, ${column} + ${delta})`,
});
