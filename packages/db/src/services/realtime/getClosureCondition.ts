import type { ReferencingKey } from "#src/models/realtime/ReferencingKey";
import type { Database } from "@esposter/db-schema";
import type { SQL, Table } from "drizzle-orm";

import { getParentColumns } from "#src/services/realtime/getParentColumns";
import { getReferencedFields } from "#src/services/realtime/getReferencedFields";
import { getRemovedKeyName } from "#src/services/realtime/getRemovedKeyName";
import { sql } from "drizzle-orm";

// The rows of a self-referencing table: the seed's rows, and every row whose self-reference names a row already in the
// Closure, which is the recursive subquery that names the removed rows of a reply tree at any depth
export const getClosureCondition = (
  database: Database,
  table: Table,
  key: ReferencingKey,
  seed: SQL | undefined,
): SQL | undefined => {
  if (seed === undefined) return undefined;
  const removedKeys = sql.join(
    key.columns.map((_column, index) => sql.raw(getRemovedKeyName(index))),
    sql`, `,
  );
  const seedKeys = database.select(getReferencedFields(key.columns)).from(table).where(seed);
  const closure = sql.join(
    [
      sql`with recursive closure(${removedKeys}) as (`,
      seedKeys.getSQL(),
      sql` union select `,
      sql.join(getParentColumns(key.columns), sql`, `),
      sql` from ${table} inner join closure on `,
      sql.join(
        key.columns.map(({ childColumn }, index) => sql`${childColumn} = closure.${sql.raw(getRemovedKeyName(index))}`),
        sql` and `,
      ),
      sql`) select ${removedKeys} from closure`,
    ],
    sql``,
  );
  return sql`(${sql.join(getParentColumns(key.columns), sql`, `)}) in (${closure})`;
};
