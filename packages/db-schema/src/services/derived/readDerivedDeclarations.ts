import type { DerivedColumnDeclaration } from "#src/models/derived/DerivedColumnDeclaration";
import type { Table } from "drizzle-orm";

import { TABLE_DERIVED_COLUMNS_KEY } from "#src/services/derived/constants";

// The derived columns a table collected when it was built, read off the table object `sqliteTable` wrote them to
export const readDerivedDeclarations = (
  table: { [TABLE_DERIVED_COLUMNS_KEY]?: DerivedColumnDeclaration[] } & Table,
): DerivedColumnDeclaration[] => table[TABLE_DERIVED_COLUMNS_KEY] ?? [];
