import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { is, SQL, Table } from "drizzle-orm";

// The first table a statement's SQL reads, which is the table a subquery over it selects from
export const findFirstTable = (chunk: unknown): Table | undefined => {
  if (is(chunk, Table)) return getBaseTable(chunk);
  const chunks: unknown[] = Array.isArray(chunk) ? chunk : is(chunk, SQL) ? chunk.queryChunks : [];
  for (const item of chunks) {
    const found = findFirstTable(item);
    if (found) return found;
  }

  return undefined;
};
