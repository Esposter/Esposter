import type { Table } from "drizzle-orm";

import { getColumnTable, getOriginalColumnFromAlias, getTableColumns } from "drizzle-orm";

// A table reached through an alias answers for the base table its first column belongs to
export const getBaseTable = (table: Table) => {
  const [firstColumn] = Object.values(getTableColumns(table));
  return firstColumn ? getColumnTable(getOriginalColumnFromAlias(firstColumn)) : table;
};
