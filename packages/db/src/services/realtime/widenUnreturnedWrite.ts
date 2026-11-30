import type { SQLWrapper } from "drizzle-orm";

import { checkIsStatement } from "#src/services/realtime/checkIsStatement";
import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { getWidenedKeys } from "#src/services/realtime/getWidenedKeys";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { getTableColumns } from "drizzle-orm";

// A write that asks for no RETURNING runs as one that returns its table's widened columns, so the rows it changes are
// Named by the values they hold after it, whatever its WHERE matched. Its caller asked for no rows, so it is
// Answered none. A statement that is not a write, or a table with no scope column, runs as it is
export const widenUnreturnedWrite = (
  statement: PromiseLike<unknown> & SQLWrapper,
): { answer?: (result: unknown) => unknown; statement: PromiseLike<unknown> & SQLWrapper } => {
  const table = getWriteTable(statement);
  if (!table || getStatementConfig(statement)?.returning !== undefined) return { statement };
  const columns = getTableColumns(table);
  const widenedKeys = getWidenedKeys(table).filter((key) => columns[key] !== undefined);
  if (widenedKeys.length === 0) return { statement };
  const fields = Object.fromEntries(widenedKeys.map((key) => [key, columns[key]]));
  const widened: unknown = Reflect.apply(Reflect.get(statement, "returning", statement), statement, [fields]);
  return checkIsStatement(widened) ? { answer: () => undefined, statement: widened } : { statement };
};
