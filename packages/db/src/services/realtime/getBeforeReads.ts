import type { BeforeRead } from "#src/models/realtime/BeforeRead";
import type { Database } from "@esposter/db-schema";
import type { SQLWrapper } from "drizzle-orm";

import { getDeleteBeforeReads } from "#src/services/realtime/getDeleteBeforeReads";
import { getUpdateBeforeReads } from "#src/services/realtime/getUpdateBeforeReads";
import { is } from "drizzle-orm";
import { SQLiteDeleteBase, SQLiteUpdateBase } from "drizzle-orm/sqlite-core";

// The reads a write needs before it runs, so the values its rows hold before it are named with the values they hold
// After it. An update reads the rows its WHERE matches, when its SET writes a scope column. A delete reads the rows
// Each table it cascades to holds, and the rows of each table a key sets null or to its default changes, so the
// Children that RETURNING does not report are named by their own scope values. A statement that is not a write needs
// None
export const getBeforeReads = (database: Database, statement: SQLWrapper): BeforeRead[] => {
  if (is(statement, SQLiteUpdateBase)) return getUpdateBeforeReads(database, statement);
  if (is(statement, SQLiteDeleteBase)) return getDeleteBeforeReads(database, statement);
  return [];
};
