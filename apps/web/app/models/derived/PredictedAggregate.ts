import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";
import type { AggregateReduction, DerivedRelationDeclaration } from "@esposter/db-schema";

// An aggregate the client predicts: a count or a sum a table declares over the rows of a contributing table. A count
// Reads no value column, and a sum reads the one it names
export type PredictedAggregate = {
  contributor: string;
  name: keyof PostDerivedFields;
  relation: DerivedRelationDeclaration;
  table: DerivedFieldsTableName;
} & ({ reduction: typeof AggregateReduction.Count } | { reduction: typeof AggregateReduction.Sum; value: string });
