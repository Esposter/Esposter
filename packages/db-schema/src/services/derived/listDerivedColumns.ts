import type { DerivedColumnDeclaration } from "#src/models/derived/DerivedColumnDeclaration";
import type { ColumnBuilderBase } from "drizzle-orm";

import { DerivedKind } from "#src/models/derived/DerivedKind";
import { checkIsDerivedBuilder } from "#src/services/derived/checkIsDerivedBuilder";
import { DERIVED_DECLARATION_KEY } from "#src/services/derived/constants";
import { getDerivedInputs } from "#src/services/derived/getDerivedInputs";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Collects each derived column's declaration beside its table, checking that a row's inputs are columns of that row.
// An aggregate's inputs live on its contributing table, which may not be built yet, so they are checked when it is read
export const listDerivedColumns = (
  tableName: string,
  columns: Record<string, ColumnBuilderBase>,
): DerivedColumnDeclaration[] =>
  Object.entries(columns).flatMap(([name, builder]) => {
    if (!checkIsDerivedBuilder(builder)) return [];

    const declaration = builder[DERIVED_DECLARATION_KEY];
    const inputs = getDerivedInputs(declaration);
    if (declaration.kind !== DerivedKind.Aggregate) {
      const missingInput = inputs.find((input) => !Object.hasOwn(columns, input));
      if (missingInput !== undefined)
        throw new InvalidOperationError(
          Operation.Create,
          `${tableName}.${name}`,
          `names a missing input, ${missingInput}`,
        );
    }

    return [{ ...declaration, inputs, name }];
  });
