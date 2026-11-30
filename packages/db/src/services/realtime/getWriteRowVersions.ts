import type { RecordedStatement } from "#src/models/realtime/RecordedStatement";
import type { RowVersion } from "@esposter/db-schema";

import { getRowKeyFieldNames } from "#src/services/realtime/getRowKeyFieldNames";
import { getRowVersion } from "#src/services/realtime/getRowVersion";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { checkIsRecord } from "@esposter/shared";

// The rows a request's writes changed, each at the version it now holds. A write names the rows it returned, so a
// Statement that is not a write, or that returned none, names none
export const getWriteRowVersions = (statements: RecordedStatement[]): RowVersion[] =>
  statements.flatMap(({ rows, statement }) => {
    const table = getWriteTable(statement);
    if (!table) return [];
    const keyFieldNames = getRowKeyFieldNames(table);
    if (!keyFieldNames) return [];
    return rows.flatMap((row) => {
      if (!checkIsRecord(row)) return [];
      const rowVersion = getRowVersion(table, keyFieldNames, row);
      return rowVersion === undefined ? [] : [rowVersion];
    });
  });
