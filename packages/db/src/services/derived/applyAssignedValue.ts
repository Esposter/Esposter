import type { SQL } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

// An assigned value, as the set entry of the write that determines it. As with a counter step, the dialect raises the
// Row's version in the same statement the entry rides in
export const applyAssignedValue = <TColumn extends SQLiteColumn>(
  column: TColumn,
  value: SQL | TColumn["_"]["data"],
) => ({ [column.name]: value });
