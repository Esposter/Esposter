import type { ReferencingKey } from "#src/models/realtime/ReferencingKey";
import type { Database } from "@esposter/db-schema";
import type { SQL, Table } from "drizzle-orm";

import { getChildColumns } from "#src/services/realtime/getChildColumns";
import { getReferencedFields } from "#src/services/realtime/getReferencedFields";
import { sql } from "drizzle-orm";

// The rows of a child table whose key columns hold the referenced columns of a removed parent row
export const getKeyCondition = (
  database: Database,
  key: ReferencingKey,
  parent: Table,
  parentCondition: SQL | undefined,
): SQL | undefined => {
  if (parentCondition === undefined) return undefined;
  const parentKeys = database.select(getReferencedFields(key.columns)).from(parent).where(parentCondition);
  return sql`(${sql.join(getChildColumns(key.columns), sql`, `)}) in ${parentKeys}`;
};
