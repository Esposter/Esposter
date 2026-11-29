import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";

import { checkDerivedContributor } from "#src/services/derived/checkDerivedContributor";
import { readDerivedDeclarations } from "@esposter/db-schema";
import { getTableName } from "drizzle-orm";

// Writes the derived set from every table's collected declarations, sorted so a regeneration diffs one line per change
export const generateDerivedColumns = (tables: SQLiteTable[]): DerivedColumnEntry[] => {
  const tableMap = new Map(tables.map((table) => [getTableName(table), table]));
  return tables
    .flatMap((table) =>
      readDerivedDeclarations(table).map((declaration) => {
        const entry: DerivedColumnEntry = { ...declaration, table: getTableName(table) };
        checkDerivedContributor(entry, tableMap);
        return entry;
      }),
    )
    .toSorted((firstEntry, secondEntry) =>
      firstEntry.table === secondEntry.table
        ? firstEntry.name.localeCompare(secondEntry.name)
        : firstEntry.table.localeCompare(secondEntry.table),
    );
};
