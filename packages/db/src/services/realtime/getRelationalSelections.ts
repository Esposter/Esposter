import type { ChunkScan } from "#src/models/realtime/ChunkScan";
import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { SQLWrapper, Table } from "drizzle-orm";

import { checkIsSelectedColumn } from "#src/services/realtime/checkIsSelectedColumn";
import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { getRootAlias } from "#src/services/realtime/getRootAlias";
import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { getTableColumns, getTableName } from "drizzle-orm";

// A relational query selects its root table's columns, or the ones its config names. They are read through the root's
// Alias, so a statement that does not declare one names no key
export const getRelationalSelections = (statement: SQLWrapper, table: Table, scan: ChunkScan): ReadSelection[] => {
  const occurrence = getRootAlias(scan, table);
  if (occurrence === undefined) return [];
  const configured = getStatementConfig(statement)?.columns;
  const tableName = getTableName(getBaseTable(table));
  return Object.keys(getTableColumns(table))
    .filter((key) => checkIsSelectedColumn(configured, key))
    .map((key) => ({ column: key, occurrence, selectedAs: key, table: tableName }));
};
