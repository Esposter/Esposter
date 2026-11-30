import type { ReferencingColumn } from "#src/models/realtime/ReferencingColumn";
import type { Column, Table } from "drizzle-orm";

import { getColumnKey } from "#src/services/realtime/getColumnKey";

// The columns a foreign key holds, each paired with the column of the referenced row it takes its value from, by
// Position
export const getReferencingColumns = (
  table: Table,
  columns: Column[],
  foreignTable: Table,
  foreignColumns: Column[],
): ReferencingColumn[] =>
  columns.flatMap((column, index): ReferencingColumn[] => {
    const referencedColumn = foreignColumns[index];
    const key = getColumnKey(table, column);
    const parentColumn = referencedColumn === undefined ? undefined : getColumnKey(foreignTable, referencedColumn);
    return key !== undefined && parentColumn !== undefined && referencedColumn !== undefined
      ? [{ childColumn: column, column: key, parentColumn, referencedColumn }]
      : [];
  });
