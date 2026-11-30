import type { AnyColumn } from "drizzle-orm";

import { sql } from "drizzle-orm";

// The value a conflicting insert would have written to a column, named in an upsert's set clause
export const excluded = (column: AnyColumn) => sql`excluded.${sql.identifier(column.name)}`;
