import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { PredictedAggregate } from "#src/models/derived/PredictedAggregate";
import type { DerivedColumnDeclaration } from "@esposter/db-schema";

import { checkIsPostDerivedField } from "#src/services/derived/checkIsPostDerivedField";
import { AggregateReduction, DerivedKind, DerivedPrediction } from "@esposter/db-schema";

// The aggregates a table declares that the client predicts: its counts and sums over a contributing table, each as the
// Declaration names it. A max names no relation the client moves, and an aggregate the store holds no field for is left
export const getPredictedAggregates = (
  table: DerivedFieldsTableName,
  declarations: DerivedColumnDeclaration[],
): PredictedAggregate[] =>
  declarations.flatMap((declaration): PredictedAggregate[] => {
    if (
      declaration.kind !== DerivedKind.Aggregate ||
      declaration.prediction !== DerivedPrediction.Predicted ||
      declaration.reduction === AggregateReduction.Max ||
      !checkIsPostDerivedField(declaration.name)
    )
      return [];

    const base = {
      contributor: declaration.contributor,
      name: declaration.name,
      relation: declaration.relation,
      table,
    };
    if (declaration.reduction === AggregateReduction.Sum)
      return [{ ...base, reduction: declaration.reduction, value: declaration.value }];

    return [{ ...base, reduction: declaration.reduction }];
  });
