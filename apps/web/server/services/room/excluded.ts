import type { AnyColumn } from "drizzle-orm";

import { sql } from "drizzle-orm";

export const excluded = (column: AnyColumn) => sql`excluded.${sql.identifier(column.name)}`;
