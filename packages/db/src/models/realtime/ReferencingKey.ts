import type { ReferencingColumn } from "#src/models/realtime/ReferencingColumn";
import type { Table } from "drizzle-orm";

// A foreign key as the table holding it sees it: the table, what a delete of the referenced row does to it, and the
// Columns it holds
export interface ReferencingKey {
  action?: string | undefined;
  columns: ReferencingColumn[];
  table: Table;
}
