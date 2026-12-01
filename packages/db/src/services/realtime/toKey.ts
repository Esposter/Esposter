import type { ReadColumn } from "#src/models/realtime/ReadColumn";

import { getTableName } from "drizzle-orm";

export const toKey = ({ key, occurrence, owner }: ReadColumn, level: number) => ({
  column: key,
  level,
  occurrence,
  table: getTableName(owner),
});
