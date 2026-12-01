import type { BeforeRead } from "#src/models/realtime/BeforeRead";
import type { Database } from "@esposter/db-schema";
import type { SQLWrapper } from "drizzle-orm";

import { getScopeKeys } from "#src/services/realtime/getScopeKeys";
import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { getWhere } from "#src/services/realtime/getWhere";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { selectScope } from "#src/services/realtime/selectScope";
import { checkIsRecord } from "@esposter/shared";

export const getUpdateBeforeReads = (database: Database, statement: SQLWrapper): BeforeRead[] => {
  const table = getWriteTable(statement);
  const config = getStatementConfig(statement);
  const set = config?.set;
  if (!table || !checkIsRecord(set)) return [];
  const scopeKeys = getScopeKeys(table);
  if (!Object.keys(set).some((key) => scopeKeys.includes(key))) return [];
  return [{ select: selectScope(database, table, scopeKeys, getWhere(config)), table }];
};
