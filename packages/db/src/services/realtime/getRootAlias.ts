import type { ChunkScan } from "#src/models/realtime/ChunkScan";
import type { Table } from "drizzle-orm";

import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { getTableName } from "drizzle-orm";

// The alias a relational query gives its root table in its own FROM, such as `from "table" as "alias"`, which its
// Selected columns are read through. It is the declaration at the statement's top level, not one a nested relation
// Declares
export const getRootAlias = ({ declarations, depths }: ChunkScan, table: Table) => {
  const tableName = getTableName(getBaseTable(table));
  return declarations.find(
    ({ start, table: declared }) => (depths[start] ?? 0) === 0 && getTableName(getBaseTable(declared)) === tableName,
  )?.alias;
};
