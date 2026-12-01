import type { Database } from "@esposter/db-schema";
import type { SQL, Table } from "drizzle-orm";

import { getTableColumns } from "drizzle-orm";

// The scope columns of a table's rows that match a condition, keyed as the table's definition keys them
export const selectScope = (database: Database, table: Table, scopeKeys: string[], where: SQL | undefined) => {
  const columns = Object.entries(getTableColumns(table)).filter(([key]) => scopeKeys.includes(key));
  return database.select(Object.fromEntries(columns)).from(table).where(where);
};
