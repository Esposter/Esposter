import type { Table } from "drizzle-orm";

// A base table's column by the key its table definition gives it, which is the key a scope declaration names.
// `relation` is the name the reference reads the column through, which is the name a join's ON condition gives the
// Relation it joins. `occurrence` is the table occurrence the column is read from: the alias or name the statement
// Gives that table, or the base occurrence a derived table reads the column from
export interface ReadColumn {
  key: string;
  occurrence: string;
  owner: Table;
  relation: string;
}
