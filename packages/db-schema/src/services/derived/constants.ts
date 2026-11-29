import type { DerivedDeclaration } from "#src/models/derived/DerivedDeclaration";

import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import { SITE_NAME } from "@esposter/shared";

// The property a column's declaration rides on, on the column's builder. `Symbol.for` reads the global symbol registry,
// So every copy of this package reads the same slot, as `TABLE_SCOPE_KEY` does
export const DERIVED_DECLARATION_KEY = Symbol.for(`${SITE_NAME.toLowerCase()}.derivedDeclaration`);
// The property a table collects its derived columns' declarations under, written beside the table by `sqliteTable`
export const TABLE_DERIVED_COLUMNS_KEY = Symbol.for(`${SITE_NAME.toLowerCase()}.tableDerivedColumns`);
// The type-level brand a derived column's value carries, which `DerivedKeys` reads. A string key rather than a unique
// Symbol, since a declaration emit cannot name a unique symbol from every module that infers a schema's type
export const DERIVED_VALUE_KEY = "__derived";

// The declaration of a counter the server answers and never recomputes: its writes move it, and an answer reads it
// Back, so the server never recomputes it
export const ANSWER_ONLY_COUNTER_DECLARATION = {
  inputs: [],
  kind: DerivedKind.Counter,
  prediction: DerivedPrediction.AnswerOnly,
} satisfies DerivedDeclaration;
