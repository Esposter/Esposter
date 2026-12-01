import type { SQLWrapper, Table } from "drizzle-orm";

import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { checkIsRecord } from "@esposter/shared";
import { getTableColumns, is } from "drizzle-orm";
import { SQLiteUpdateBase } from "drizzle-orm/sqlite-core";

// The columns a write changes. An update changes the columns it sets and its `$onUpdate` columns, and an insert or a
// Delete changes which rows the table holds, a row-set change, so it names no columns (`undefined`)
export const getWriteColumns = (table: Table, statement: SQLWrapper): string[] | undefined => {
  if (!is(statement, SQLiteUpdateBase)) return undefined;
  const columns = getTableColumns(table);
  const set = getStatementConfig(statement)?.set;
  const setKeys = checkIsRecord(set) ? Object.keys(set) : [];
  const updatedKeys = Object.keys(columns).filter((key) => columns[key]?.onUpdateFn !== undefined);
  return [...new Set([...setKeys, ...updatedKeys].map((key) => columns[key]?.name ?? key))];
};
