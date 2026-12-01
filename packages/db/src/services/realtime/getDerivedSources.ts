import type { DerivedSource } from "#src/models/realtime/DerivedSource";
import type { DerivedSubquery } from "#src/models/realtime/DerivedSubquery";
import type { ReadContext } from "#src/models/realtime/ReadContext";

import { getLevelIndex } from "#src/services/realtime/getLevelIndex";
import { toReadColumns } from "#src/services/realtime/toReadColumns";
import { Column, getTableName, is } from "drizzle-orm";

// The source of each column a subquery selects, read in the subquery's own level. A source names its table occurrence
// Only when the level declares one occurrence of its table: the selected column's own alias is lost once the subquery
// Is aliased
export const getDerivedSources = (subquery: DerivedSubquery, inner: ReadContext): DerivedSource[] => {
  const level = getLevelIndex(inner);
  return Object.values(subquery.selectedFields).flatMap((field) => {
    if (!is(field, Column)) return [];
    return toReadColumns(field, inner.derived).flatMap(({ key, owner }) => {
      const table = getTableName(owner);
      const occurrences = inner.declared.filter(
        (declaration) => declaration.level === inner.level && declaration.table === table,
      );
      const [occurrence] = occurrences;
      return occurrences.length === 1 && occurrence
        ? [{ key: { column: key, level, occurrence: occurrence.occurrence, table }, name: field.name }]
        : [];
    });
  });
};
