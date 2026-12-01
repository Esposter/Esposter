import type { JoinContext } from "#src/models/realtime/JoinContext";
import type { ReadColumn } from "#src/models/realtime/ReadColumn";

// A left join keeps the rows of the table it does not null-fill, whatever its ON clause tests, so a condition on that
// Table removes none of its rows and is a filter on it, not a scope
export const checkIsKeptByLeftJoin = (readColumn: ReadColumn, join: JoinContext | undefined) =>
  join?.isLeft === true && readColumn.relation !== join.relation;
