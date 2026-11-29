import type { DerivedColumnDeclaration } from "#src/models/derived/DerivedColumnDeclaration";

import { AggregateReduction } from "#src/models/derived/AggregateReduction";
import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedRelation } from "#src/models/derived/DerivedRelation";

// The triggers that keep one count or sum over a relation equal to its contributing rows. A contributing row moves each
// Of its targets by the difference its contribution makes, and raises each target's version. A target's update time is
// Left alone, since a count is not an edit. A change to the relation's key column is refused, so a row cannot move
// Between targets without its contribution moving with it. A max has no trigger: its contributor is in another store
export const createDerivedTriggerSql = (targetTableName: string, declaration: DerivedColumnDeclaration): string[] => {
  if (declaration.kind !== DerivedKind.Aggregate || declaration.reduction === AggregateReduction.Max) return [];

  const { contributor, name, relation } = declaration;
  const contribution = (row: string) =>
    declaration.reduction === AggregateReduction.Count
      ? `CASE WHEN ${row}."deletedAt" IS NULL THEN 1 ELSE 0 END`
      : `CASE WHEN ${row}."deletedAt" IS NULL THEN ${row}."${declaration.value}" ELSE 0 END`;
  const target = (row: string) =>
    relation.kind === DerivedRelation.Ancestors
      ? `"id" IN (SELECT value FROM json_each(${row}."${relation.column}"))`
      : `"id" = ${row}."${relation.column}"`;
  const move = (row: string, delta: string) =>
    `UPDATE "${targetTableName}" SET "${name}" = "${name}" + (${delta}), "version" = "version" + 1 WHERE ${target(row)};`;
  const updatedColumns =
    declaration.reduction === AggregateReduction.Count ? `"deletedAt"` : `"deletedAt", "${declaration.value}"`;

  return [
    `CREATE TRIGGER "${contributor}_${name}_insert" AFTER INSERT ON "${contributor}" WHEN ${contribution("NEW")} <> 0 BEGIN ${move("NEW", contribution("NEW"))} END;`,
    `CREATE TRIGGER "${contributor}_${name}_delete" AFTER DELETE ON "${contributor}" WHEN ${contribution("OLD")} <> 0 BEGIN ${move("OLD", `-(${contribution("OLD")})`)} END;`,
    `CREATE TRIGGER "${contributor}_${name}_update" AFTER UPDATE OF ${updatedColumns} ON "${contributor}" WHEN ${contribution("OLD")} <> ${contribution("NEW")} BEGIN ${move("NEW", `${contribution("NEW")} - ${contribution("OLD")}`)} END;`,
    `CREATE TRIGGER "${contributor}_${relation.column}_key" BEFORE UPDATE OF "${relation.column}" ON "${contributor}" WHEN OLD."${relation.column}" IS NOT NEW."${relation.column}" BEGIN SELECT RAISE(ABORT, '${contributor}.${relation.column} is a relation key and cannot change'); END;`,
  ];
};
