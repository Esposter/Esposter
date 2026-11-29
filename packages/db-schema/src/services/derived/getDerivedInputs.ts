import type { DerivedDeclaration } from "#src/models/derived/DerivedDeclaration";

import { AggregateReduction } from "#src/models/derived/AggregateReduction";
import { DerivedKind } from "#src/models/derived/DerivedKind";

// The columns a declaration reads: a row's own named inputs, or an aggregate's relation column and its value column
export const getDerivedInputs = (declaration: DerivedDeclaration): string[] => {
  if (declaration.kind !== DerivedKind.Aggregate) return declaration.inputs;
  const relationInputs = declaration.relation ? [declaration.relation.column] : [];
  if (declaration.reduction === AggregateReduction.Count) return relationInputs;
  return [...relationInputs, declaration.value];
};
