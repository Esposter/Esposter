import type { BatchItem } from "#src/models/realtime/BatchItem";
import type { Database } from "@esposter/db-schema";

// Runs the items of one batch, in order, and resolves to their results in the same order. The items are drizzle queries
// Of any kind, so they are handed over as they are, which the batch's own tuple type cannot take from a list
export const batchStatements = (database: Database, items: unknown[]): Promise<unknown[]> =>
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: drizzle's batch takes a non-empty tuple of
     its own statement types, and the statements are a list built at run time */
  database.batch(items as [BatchItem, ...BatchItem[]]);
