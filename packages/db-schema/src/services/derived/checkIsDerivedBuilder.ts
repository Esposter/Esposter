import type { DerivedDeclaration } from "#src/models/derived/DerivedDeclaration";
import type { ColumnBuilderBase } from "drizzle-orm";

import { DERIVED_DECLARATION_KEY } from "#src/services/derived/constants";

// Whether a column builder was declared derived by `derived`, which is the one writer of its declaration slot
export const checkIsDerivedBuilder = (
  builder: ColumnBuilderBase,
): builder is { [DERIVED_DECLARATION_KEY]: DerivedDeclaration } & ColumnBuilderBase =>
  DERIVED_DECLARATION_KEY in builder;
