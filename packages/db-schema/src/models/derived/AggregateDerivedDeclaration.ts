import type { AggregateReduction } from "#src/models/derived/AggregateReduction";
import type { BaseAggregateDerivedDeclaration } from "#src/models/derived/BaseAggregateDerivedDeclaration";
import type { DerivedRelationDeclaration } from "#src/models/derived/DerivedRelationDeclaration";

// A count reads no value column, so its only input is the relation's column on the contributing rows. A sum or a max
// Reads one value column of them as well. A max across stores names no relation: its store holds one target, which
// Every contributing row moves
export type AggregateDerivedDeclaration =
  | ({
      reduction: typeof AggregateReduction.Count;
      relation: DerivedRelationDeclaration;
    } & BaseAggregateDerivedDeclaration)
  | ({
      reduction: typeof AggregateReduction.Max;
      relation?: DerivedRelationDeclaration;
      value: string;
    } & BaseAggregateDerivedDeclaration)
  | ({
      reduction: typeof AggregateReduction.Sum;
      relation: DerivedRelationDeclaration;
      value: string;
    } & BaseAggregateDerivedDeclaration);
