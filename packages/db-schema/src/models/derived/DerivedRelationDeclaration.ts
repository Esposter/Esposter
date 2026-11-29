import type { DerivedRelation } from "#src/models/derived/DerivedRelation";

// A relation names the column a contributing row carries its targets by.
export interface DerivedRelationDeclaration {
  column: string;
  kind: DerivedRelation;
}
