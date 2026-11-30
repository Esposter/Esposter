import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

import { createExactLengthCheckSql } from "#src/services/shared/createExactLengthCheckSql";
import { sql } from "drizzle-orm";

// The lowercase hex SHA-256 a content-addressed object is stored under, an asset or a version: 64 characters, each a
// Lowercase hex digit. SQLite has no regex operator, so the digit set is GLOB's character class, which is
// Case-sensitive as the lowercase set requires
export const createContentHashCheckSql = (column: SQLiteColumn) =>
  sql`${createExactLengthCheckSql(column, 64)} AND ${column} NOT GLOB '*[^0-9a-f]*'`;
