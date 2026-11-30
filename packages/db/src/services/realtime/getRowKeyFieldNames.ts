import type { SQLiteTable } from "drizzle-orm/sqlite-core";

import { checkIsSecretColumn } from "#src/services/realtime/checkIsSecretColumn";
import { getScopeKeys } from "#src/services/realtime/getScopeKeys";
import { listKeyFieldNames } from "@esposter/db-schema";
import { getTableName } from "drizzle-orm";

// The fields a table's rows are named by, or undefined when it names none: a table no topic names is untracked, and so
// Is a key a credential is part of, since the header never carries one
export const getRowKeyFieldNames = (table: SQLiteTable): string[] | undefined => {
  const tableName = getTableName(table);
  const keyFieldNames = listKeyFieldNames(table);
  if (
    getScopeKeys(table).length === 0 ||
    keyFieldNames.length === 0 ||
    keyFieldNames.some((fieldName) => checkIsSecretColumn(tableName, fieldName))
  )
    return undefined;
  return keyFieldNames;
};
