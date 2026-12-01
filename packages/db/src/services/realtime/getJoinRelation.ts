import { getNameValue } from "#src/services/realtime/getNameValue";
import { getTableName, is, SQL, Subquery, Table } from "drizzle-orm";

// The relation a join names: a table, a subquery, or a table under an alias, which the statement writes as the aliased
// Table itself. An unaliased table is written as its name, so its relation is that name
export const getJoinRelation = (chunk: unknown) => {
  if (is(chunk, Table)) return getTableName(chunk);
  if (is(chunk, Subquery)) return chunk._.alias;
  if (!is(chunk, SQL)) return undefined;
  const last = chunk.queryChunks.at(-1);
  return is(last, Table) ? getTableName(last) : getNameValue(last);
};
