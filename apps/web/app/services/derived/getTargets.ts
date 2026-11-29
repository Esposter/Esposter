import type { DerivedRelationDeclaration } from "@esposter/db-schema";

import { DerivedRelation } from "@esposter/db-schema";

// The rows a relation names as the targets a contributing row moves: one for a foreign key, every one of a list
export const getTargets = (row: object, relation: DerivedRelationDeclaration): string[] => {
  const column: unknown = Reflect.get(row, relation.column);
  if (relation.kind === DerivedRelation.Foreign) return typeof column === "string" ? [column] : [];

  return Array.isArray(column) ? column.filter((target): target is string => typeof target === "string") : [];
};
