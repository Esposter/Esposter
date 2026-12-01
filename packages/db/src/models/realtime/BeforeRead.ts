import type { BatchItem } from "#src/services/realtime/batchStatements";
import type { Table } from "drizzle-orm";

// A read a write makes before it runs, and the table whose rows it reads
export interface BeforeRead {
  select: BatchItem;
  table: Table;
}
