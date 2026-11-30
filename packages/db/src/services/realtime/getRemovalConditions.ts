import type { ChangedCondition } from "#src/models/realtime/ChangedCondition";
import type { IncomingKey } from "#src/models/realtime/IncomingKey";
import type { Database } from "@esposter/db-schema";
import type { SQL, Table } from "drizzle-orm";

import { getClosureCondition } from "#src/services/realtime/getClosureCondition";
import { getKeyCondition } from "#src/services/realtime/getKeyCondition";
import { tableNameReferencingKeysMap } from "#src/services/realtime/tableNameReferencingKeysMap";
import { walkCascade } from "#src/services/realtime/walkCascade";
import { getOrCreate, takeOne } from "@esposter/shared";
import { getTableName, or, sql } from "drizzle-orm";

// The condition over each table a delete removes rows from, as a subquery over the delete's own WHERE and its parents'
// Conditions. A child's rows are those whose key holds a referenced value of a removed parent row, so a condition reads
// Only its parents' conditions, and no value an earlier statement returned: the reads can sit in one batch before the
// Delete they precede. A self-reference (a reply's parent is a post) is the one cycle, and its rows are the closure of
// The rows the other keys remove, which a recursive subquery reads. A cycle through other tables is not walked, so its
// Tables have no condition and are not read
export const getRemovalConditions = (database: Database, table: Table, where: SQL | undefined) => {
  const rootName = getTableName(table);
  const { removedTables } = walkCascade(table);
  const removedNames = new Set(removedTables.map((removedTable) => getTableName(removedTable)));
  const tableNameIncomingKeysMap = new Map<string, IncomingKey[]>();
  const tableNameChangedKeysMap = new Map<string, IncomingKey[]>();
  for (const parent of removedTables)
    for (const key of tableNameReferencingKeysMap.get(getTableName(parent)) ?? []) {
      if (key.action === "cascade" && removedNames.has(getTableName(key.table)))
        getOrCreate(tableNameIncomingKeysMap, getTableName(key.table), () => []).push({ key, parent });
      if ((key.action === "set null" || key.action === "set default") && !removedNames.has(getTableName(key.table)))
        getOrCreate(tableNameChangedKeysMap, getTableName(key.table), () => []).push({ key, parent });
    }

  const tableNameRemovalConditionMap = new Map<string, SQL | undefined>();
  const visiting = new Set<string>();
  // The condition a table's rows must meet to be removed by a delete, or undefined when none of them is
  const conditionOf = (target: Table): SQL | undefined => {
    const name = getTableName(target);
    if (tableNameRemovalConditionMap.has(name)) return tableNameRemovalConditionMap.get(name);
    if (visiting.has(name)) return undefined;
    visiting.add(name);
    const incomingKeys = tableNameIncomingKeysMap.get(name) ?? [];
    const seed = or(
      name === rootName ? (where ?? sql`true`) : undefined,
      ...incomingKeys
        .filter(({ parent }) => getTableName(parent) !== name)
        .map(({ key, parent }) => getKeyCondition(database, key, parent, conditionOf(parent))),
    );
    const selfKeys = incomingKeys.filter(({ parent }) => getTableName(parent) === name).map(({ key }) => key);
    const condition =
      selfKeys.length === 0 ? seed : or(...selfKeys.map((key) => getClosureCondition(database, target, key, seed)));
    visiting.delete(name);
    tableNameRemovalConditionMap.set(name, condition);
    return condition;
  };
  // A changed child's rows are those its changing keys reach from a removed parent, so each key's condition is over the
  // Parent's
  const changedConditions: ChangedCondition[] = Array.from(tableNameChangedKeysMap.values(), (incomingKeys) => ({
    condition: or(
      ...incomingKeys.map(({ key, parent }) => getKeyCondition(database, key, parent, conditionOf(parent))),
    ),
    table: takeOne(incomingKeys, 0).key.table,
  }));
  return { changedConditions, conditionOf, removedTables };
};
