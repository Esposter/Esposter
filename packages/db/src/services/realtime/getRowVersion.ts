import type { RowVersion } from "@esposter/db-schema";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";

import { getTableName } from "drizzle-orm";

// One row a write returned, named by its primary key's fields, the fields the overlay holds the row by, and at the
// Version the write left it. Each key value is named as the row holds it, a string or a number, so the header's key is
// The entry's key. A row with a key value missing names no row, and one with no version was not widened, so neither is
// Named
export const getRowVersion = (
  table: SQLiteTable,
  keyFieldNames: string[],
  row: Record<string, unknown>,
): RowVersion | undefined => {
  const tableName = getTableName(table);
  const { version } = row;
  if (typeof version !== "number") return undefined;

  const keyEntries = keyFieldNames.map((fieldName) => [fieldName, row[fieldName]] as const);
  if (
    !keyEntries.every(
      (entry): entry is readonly [string, number | string] =>
        typeof entry[1] === "string" || typeof entry[1] === "number",
    )
  )
    return undefined;
  const key = Object.fromEntries(keyEntries);
  return { key, table: tableName, version };
};
