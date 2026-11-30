import type { Column, Table } from "drizzle-orm";

import { getTableColumns } from "drizzle-orm";

// The key a column is held under in its table's definition, which is the name a scope declaration and a returned row
// Use
export const getColumnKey = (table: Table, column: Column): string | undefined => {
  const columns = getTableColumns(table);
  return Object.keys(columns).find((key) => columns[key]?.name === column.name);
};
