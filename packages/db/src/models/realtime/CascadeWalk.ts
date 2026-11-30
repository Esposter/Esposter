import type { Table } from "drizzle-orm";

export interface CascadeWalk {
  // The tables a delete changes beyond its own rows, each once: a cascade removes rows from its child, and a key that
  // Sets the child's value to null or to its default changes the child, so the deleted table is left out of this list
  changedTables: Table[];
  // The tables a delete removes rows from, the deleted table included
  removedTables: Table[];
}
