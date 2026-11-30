import type { SQLiteTable } from "drizzle-orm/sqlite-core";

import { getWidenedKeys } from "#src/services/realtime/getWidenedKeys";
import { checkIsRecord } from "@esposter/shared";
import { getTableColumns } from "drizzle-orm";

// A write's RETURNING names the scope values of the rows it returns, and its topics are keyed by them, and its row
// Versions carry the version it left each row at. So the projection is widened with those columns the caller did not
// Ask for, here rather than in each caller, which would have to remember to ask for them. The caller is answered only
// The columns it asked for, and a projection that already holds every widened column is left as it is
export const widenReturning = (
  table: SQLiteTable,
  fields: Record<string, unknown>,
): { answer?: (result: unknown) => unknown; fields: Record<string, unknown> } => {
  const columns = getTableColumns(table);
  const added = getWidenedKeys(table).filter((key) => !(key in fields) && columns[key] !== undefined);
  if (added.length === 0) return { fields };
  const keys = Object.keys(fields);
  const pick = (row: unknown) => (checkIsRecord(row) ? Object.fromEntries(keys.map((key) => [key, row[key]])) : row);
  return {
    answer: (result) => (Array.isArray(result) ? result.map((row) => pick(row)) : pick(result)),
    fields: { ...fields, ...Object.fromEntries(added.map((key) => [key, columns[key]])) },
  };
};
