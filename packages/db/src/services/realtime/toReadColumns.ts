import type { DerivedSubquery } from "#src/models/realtime/DerivedSubquery";
import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { Column } from "drizzle-orm";

import { getDerivedColumns } from "#src/services/realtime/getDerivedColumns";
import { getNamedColumns } from "#src/services/realtime/getNamedColumns";
import { getColumnTable, getOriginalColumnFromAlias, getTableName } from "drizzle-orm";

export const toReadColumns = (column: Column, derived: Map<string, DerivedSubquery>): ReadColumn[] => {
  const baseColumn = getOriginalColumnFromAlias(column);
  const owner = getColumnTable(baseColumn);
  const subquery = derived.get(getTableName(owner));
  return subquery
    ? getDerivedColumns(subquery, baseColumn.name, derived, toReadColumns)
    : getNamedColumns(owner, baseColumn.name, getTableName(getColumnTable(column)));
};
