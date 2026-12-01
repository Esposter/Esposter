import type { BeforeRead } from "#src/models/realtime/BeforeRead";
import type { Database } from "@esposter/db-schema";
import type { SQLWrapper } from "drizzle-orm";

import { getRemovalConditions } from "#src/services/realtime/getRemovalConditions";
import { getScopeKeys } from "#src/services/realtime/getScopeKeys";
import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { getWhere } from "#src/services/realtime/getWhere";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { selectScope } from "#src/services/realtime/selectScope";

export const getDeleteBeforeReads = (database: Database, statement: SQLWrapper): BeforeRead[] => {
  const table = getWriteTable(statement);
  if (!table) return [];
  const { changedConditions, conditionOf, removedTables } = getRemovalConditions(
    database,
    table,
    getWhere(getStatementConfig(statement)),
  );
  const removedReads = removedTables.map((removedTable) => ({
    condition: conditionOf(removedTable),
    table: removedTable,
  }));
  return [...removedReads, ...changedConditions].flatMap(({ condition, table: readTable }) => {
    const scopeKeys = getScopeKeys(readTable);
    // A table with no condition is not walked, and one with no scope column holds nothing a topic names
    return condition === undefined || scopeKeys.length === 0
      ? []
      : [{ select: selectScope(database, readTable, scopeKeys, condition), table: readTable }];
  });
};
