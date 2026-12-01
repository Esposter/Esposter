import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { Column } from "drizzle-orm";

import { toReadColumns } from "#src/services/realtime/toReadColumns";
import { getTableName } from "drizzle-orm";

// The columns a select list names, under the name it selects them by, read in the occurrence the column belongs to
export const toSelections = (column: Column, selectedAs: string): ReadSelection[] =>
  toReadColumns(column, new Map()).map((readColumn) => ({
    column: readColumn.key,
    occurrence: readColumn.occurrence,
    selectedAs,
    table: getTableName(readColumn.owner),
  }));
