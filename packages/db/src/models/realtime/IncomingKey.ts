import type { ReferencingKey } from "#src/models/realtime/ReferencingKey";
import type { Table } from "drizzle-orm";

// A cascading key from a table a delete removes rows from, into the table that holds it
export interface IncomingKey {
  key: ReferencingKey;
  parent: Table;
}
