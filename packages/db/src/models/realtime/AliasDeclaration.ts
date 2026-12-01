import type { Table } from "drizzle-orm";

// A table declared under an alias, in the flat chunk array it is written in. Its region is the parenthesised group it
// Sits in: a relation's subquery declares its own alias, which the group's references read, and no other group's do.
export interface AliasDeclaration {
  alias: string;
  end: number;
  start: number;
  table: Table;
}
