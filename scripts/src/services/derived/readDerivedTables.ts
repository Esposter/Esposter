import * as dbSchema from "@esposter/db-schema";
import { is } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";

// Every table of every store: the core's registry, and each object's tables, which the package exports by name
export const readDerivedTables = (): SQLiteTable[] => [
  ...new Set([...Object.values(dbSchema.schema), ...Object.values(dbSchema).filter((value) => is(value, SQLiteTable))]),
];
