import type { DerivedRelation } from "#src/models/derived/DerivedRelation";

// A relation names the column a contributing row carries its targets by. An ancestors relation names every target in a
// JSON array, and a foreign one names the single target
export interface DerivedRelationDeclaration {
  column: string;
  kind: DerivedRelation;
}
