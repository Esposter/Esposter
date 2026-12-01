import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadSetScope } from "#src/models/realtime/ReadSetScope";

import { addFilters } from "#src/services/realtime/addFilters";
import { checkIsKeptByLeftJoin } from "#src/services/realtime/checkIsKeptByLeftJoin";
import { getScopeOf } from "#src/services/realtime/getScopeOf";
import { getTableName } from "drizzle-orm";

// An equality names the rows its value selects. Through a derived table it narrows the subquery's rows, so it names
// Them without naming the table at this level, which the subquery's own level does
export const addScopes = (columns: ReadColumn[], value: unknown, context: ReadContext, isThroughSubquery: boolean) => {
  for (const readColumn of columns) {
    const { isScope, isSecret } = getScopeOf(readColumn);
    if (!isScope || checkIsKeptByLeftJoin(readColumn, context.join)) {
      addFilters([readColumn], context);
      continue;
    }

    const table = getTableName(readColumn.owner);
    const scope: ReadSetScope = { column: readColumn.key, table, value };
    context.readSet.scopes.push(isSecret ? { ...scope, isSecret: true } : scope);
    if (!isThroughSubquery) context.scopedKeys.push({ level: context.level, occurrence: readColumn.occurrence });
  }
};
