import type { Database } from "@esposter/db-schema";

// A query a batch runs. Drizzle does not export its batch item type, so it is read off the database's own `batch`
export type BatchItem = Parameters<Database["batch"]>[0][number];
