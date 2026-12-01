import type { Table } from "drizzle-orm";

import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { getTableColumns, getTableName } from "drizzle-orm";

// The base column a database column name names in a table, as a key of the table's definition
export const getNamedColumns = (table: Table, name: string, occurrence = getTableName(table)) => {
  const columns = getTableColumns(table);
  const key = Object.keys(columns).find((candidate) => columns[candidate]?.name === name);
  return key === undefined ? [] : [{ key, occurrence, owner: getBaseTable(table), relation: getTableName(table) }];
};
