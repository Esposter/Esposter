import type { SQL } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

// An assigned value, as the set entry of the write that determines it, which names no version of its own
export const applyAssignedValue = <TColumn extends SQLiteColumn>(
  column: TColumn,
  value: SQL | TColumn["_"]["data"],
) => ({ [column.name]: value });
