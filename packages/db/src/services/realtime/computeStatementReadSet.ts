import type { Declaration } from "#src/models/realtime/Declaration";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadSet } from "#src/models/realtime/ReadSet";
import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";
import type { ScopedKey } from "#src/models/realtime/ScopedKey";
import type { SQLWrapper } from "drizzle-orm";

import { checkIsNestedSelect } from "#src/services/realtime/checkIsNestedSelect";
import { enterLevel } from "#src/services/realtime/enterLevel";
import { getCorrelatedEqualities } from "#src/services/realtime/getCorrelatedEqualities";
import { getSelections } from "#src/services/realtime/getSelections";
import { scanChunks } from "#src/services/realtime/scanChunks";
import { toSelectedJoin } from "#src/services/realtime/toSelectedJoin";
import { walkSiblings } from "#src/services/realtime/walkSiblings";

// The read set of one statement the handle recorded: the tables it reads, the scope values it tests, the joins whose
// Rows are named by a scope column, and the columns it tests for null
export const computeStatementReadSet = (statement: SQLWrapper): ReadSet => {
  const readSet: ReadSet = { filters: [], joins: [], levels: [], occurrences: [], scopes: [], tables: [] };
  const level: ReadSetLevel = { tables: [] };
  readSet.levels.push(level);
  const declared: Declaration[] = [];
  const scopedKeys: ScopedKey[] = [];
  const nullFilledKeys = new Set<string>();
  // The statement's SQL is built and its top level scanned once, for the walk and for a relational query's root
  // Alias alike. The walk enters the top level as walkChunk enters any SQL, so a select that opens with a parenthesis
  // Opens a level
  const sql = statement.getSQL();
  const scan = scanChunks(sql.queryChunks);
  const context: ReadContext = {
    declared,
    derived: new Map(),
    equalities: [],
    isCondition: false,
    isInOr: false,
    isNegated: false,
    join: undefined,
    level,
    nullFilledKeys,
    readSet,
    scopedKeys,
  };
  walkSiblings(sql.queryChunks, checkIsNestedSelect(sql) ? enterLevel(context) : context, scan);
  // Only a join reads a selection, so a statement with no join skips the walk of its selections
  const selections = readSet.joins.length > 0 ? getSelections(statement, scan) : [];
  // A side borrows only through the equalities the walk read, and the correlated references among its keys
  const equalities = [
    ...context.equalities,
    ...getCorrelatedEqualities(
      context.equalities.flatMap(({ left, right }) => [left, right]),
      declared,
      level,
    ),
  ];
  readSet.joins = readSet.joins.map((join) => toSelectedJoin(join, selections, nullFilledKeys, equalities));
  // Every level the walk opened is kept, an empty one too, so an occurrence's level is its position in `levels`
  const levels = readSet.levels.map(({ tables }) => ({ tables: [...new Set(tables)].toSorted() }));
  // A declaration is scoped by an equality of its own in its level, so the scope is read from the level it was declared
  // In
  const occurrences = declared.map(({ level: declaredLevel, occurrence, table }) => ({
    isScoped: scopedKeys.some((scopedKey) => scopedKey.level === declaredLevel && scopedKey.occurrence === occurrence),
    level: readSet.levels.indexOf(declaredLevel),
    occurrence,
    table,
  }));
  return { ...readSet, levels, occurrences, tables: [...new Set(levels.flatMap(({ tables }) => tables))].toSorted() };
};
