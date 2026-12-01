import type { DerivedSource } from "#src/models/realtime/DerivedSource";
import type { Table } from "drizzle-orm";

// A subquery the statement joins: its alias, the fields it selects, the table its SQL reads first, and the source each
// Selected column holds
export interface DerivedSubquery {
  alias: string;
  base?: Table;
  selectedFields: Record<string, unknown>;
  sources: DerivedSource[];
}
