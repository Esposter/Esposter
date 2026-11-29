import type { DerivedDeclaration } from "#src/models/derived/DerivedDeclaration";
import type { DerivedValue } from "#src/models/derived/DerivedValue";
import type { ColumnBuilder, ColumnBuilderBaseConfig, ColumnType } from "drizzle-orm";

import { AggregateReduction } from "#src/models/derived/AggregateReduction";
import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DERIVED_DECLARATION_KEY } from "#src/services/derived/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Declares a column server-derived, on the column's own line: the builder carries the declaration, and `sqliteTable`
// Collects it onto the table. A declaration missing an attribute its kind needs fails here, when the schema is built.
// The value is branded in its type, so `DerivedKeys` reads the derived columns off a row
export const derived = <TBuilder extends ColumnBuilder<ColumnBuilderBaseConfig<ColumnType>>>(
  declaration: DerivedDeclaration,
  builder: TBuilder,
) => {
  if (
    declaration.kind === DerivedKind.Aggregate &&
    declaration.reduction !== AggregateReduction.Count &&
    declaration.value === undefined
  )
    throw new InvalidOperationError(Operation.Create, derived.name, `a ${declaration.reduction} names no value column`);

  return Object.assign(builder.$type<DerivedValue<TBuilder["_"]>>(), { [DERIVED_DECLARATION_KEY]: declaration });
};
