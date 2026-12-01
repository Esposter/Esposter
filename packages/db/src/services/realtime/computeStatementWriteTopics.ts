import type { RecordedStatement } from "#src/models/realtime/RecordedStatement";
import type { ColumnTopic } from "@esposter/db-schema";

import { getRowTopics } from "#src/services/realtime/getRowTopics";
import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { getWriteColumns } from "#src/services/realtime/getWriteColumns";
import { getWriteTable } from "#src/services/realtime/getWriteTable";
import { walkCascade } from "#src/services/realtime/walkCascade";
import { getColumnTopic, getTableTopic } from "@esposter/db-schema";
import { getTableName, is } from "drizzle-orm";
import { SQLiteDeleteBase } from "drizzle-orm/sqlite-core";

// The topics one statement publishes, each with the columns the write changed. A write that asks for RETURNING names
// The scope values of the rows it returned, so one that returned none changed nothing. A write that asks for none names
// The rows it read before it ran, if it made any: an update's old values, and a delete's cascaded and changed rows.
// Every changed table names its table-wide topic, and a delete's cascaded and changed tables are named table-wide,
// Since RETURNING does not report them
export const computeStatementWriteTopics = async ({
  before,
  rows,
  statement,
}: RecordedStatement): Promise<ColumnTopic[]> => {
  const table = getWriteTable(statement);
  if (!table) return [];
  const returnsRows = getStatementConfig(statement)?.returning !== undefined;
  if (returnsRows && rows.length === 0) return [];
  const columns = getWriteColumns(table, statement);
  const tableTopics = [getColumnTopic(getTableTopic(getTableName(table)), columns)];
  const rowTopics = await getRowTopics(table, rows, columns);
  const beforeTopics = (
    await Promise.all(before.map((recordedRows) => getRowTopics(recordedRows.table, recordedRows.rows, columns)))
  ).flat();
  if (!is(statement, SQLiteDeleteBase)) return [...tableTopics, ...rowTopics, ...beforeTopics];
  const cascadedTopics = walkCascade(table).changedTables.map((cascadedTable) =>
    getColumnTopic(getTableTopic(getTableName(cascadedTable)), undefined),
  );
  return [...tableTopics, ...rowTopics, ...cascadedTopics, ...beforeTopics];
};
