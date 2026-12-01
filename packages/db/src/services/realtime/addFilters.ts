import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";

import { getFilterSite } from "#src/services/realtime/getFilterSite";
import { getLevelIndex } from "#src/services/realtime/getLevelIndex";
import { getTableName } from "drizzle-orm";

// A column a condition tests, other than by a scope equality or a join, filters its table, so a row the condition
// Removes is one the table's topics must still reach
// A column in the select list or a group or order clause is no condition, so it removes no row and filters nothing
export const addFilters = (columns: ReadColumn[], context: ReadContext) => {
  const { isCondition, join, readSet } = context;
  if (!isCondition && !join) return;
  for (const readColumn of columns)
    readSet.filters.push({
      column: readColumn.key,
      filterSite: getFilterSite(readColumn, join),
      level: getLevelIndex(context),
      occurrence: readColumn.occurrence,
      table: getTableName(readColumn.owner),
    });
};
