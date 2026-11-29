import { SITE_NAME } from "@esposter/shared";

// The property a column's declaration rides on, on the column's builder. `Symbol.for` reads the global symbol registry,
// So every copy of this package reads the same slot, as `TABLE_SCOPE_KEY` does
export const DERIVED_DECLARATION_KEY = Symbol.for(`${SITE_NAME.toLowerCase()}.derivedDeclaration`);
// The property a table collects its derived columns' declarations under, written beside the table by `sqliteTable`
export const TABLE_DERIVED_COLUMNS_KEY = Symbol.for(`${SITE_NAME.toLowerCase()}.tableDerivedColumns`);
