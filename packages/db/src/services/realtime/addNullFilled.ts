import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";

import { getLevelIndex } from "#src/services/realtime/getLevelIndex";
import { getOccurrenceKey } from "#src/services/realtime/getOccurrenceKey";
import { getTableName } from "drizzle-orm";

// A left join null-fills the rows of its occurrence. A derived table's column names its base table, not an occurrence
// The statement declares, so it records nothing: its key would be the key of an outer occurrence of the same table
export const addNullFilled = (readColumn: ReadColumn, context: ReadContext) => {
  if (readColumn.relation !== readColumn.occurrence) return;
  context.nullFilledKeys.add(
    getOccurrenceKey({
      level: getLevelIndex(context),
      occurrence: readColumn.occurrence,
      table: getTableName(readColumn.owner),
    }),
  );
};
