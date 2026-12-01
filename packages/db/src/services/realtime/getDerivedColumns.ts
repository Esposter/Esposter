import type { DerivedSubquery } from "#src/models/realtime/DerivedSubquery";
import type { ReadColumn } from "#src/models/realtime/ReadColumn";

import { getNamedColumns } from "#src/services/realtime/getNamedColumns";
import { Column, getColumnTable, getOriginalColumnFromAlias, getTableName, is } from "drizzle-orm";

// A column a subquery selects reads the base column its selection names. A selection the subquery's own alias owns
// Reads the table the subquery selects from, since the alias is the subquery's name, not a table's
export const getDerivedColumns = (
  subquery: DerivedSubquery,
  name: string,
  derived: Map<string, DerivedSubquery>,
  toReadColumns: (column: Column, derived: Map<string, DerivedSubquery>) => ReadColumn[],
): ReadColumn[] =>
  Object.values(subquery.selectedFields).flatMap((field) => {
    if (!is(field, Column) || field.name !== name) return [];
    const owner = getColumnTable(getOriginalColumnFromAlias(field));
    if (getTableName(owner) === subquery.alias) return subquery.base ? getNamedColumns(subquery.base, name) : [];
    return toReadColumns(field, derived);
  });
