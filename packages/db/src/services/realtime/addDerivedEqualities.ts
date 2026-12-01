import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { Column } from "drizzle-orm";

import { getLevelIndex } from "#src/services/realtime/getLevelIndex";
import { toKey } from "#src/services/realtime/toKey";
import { getColumnTable, getTableName } from "drizzle-orm";

// A reference to a subquery's column is equal to the source that column holds, in every row the reference is in, so the
// Two are a pair the walk records. A name two selected columns share names neither of them, so it records no pair
export const addDerivedEqualities = (chunk: Column, columns: ReadColumn[], context: ReadContext) => {
  const sources = context.derived.get(getTableName(getColumnTable(chunk)))?.sources ?? [];
  const matches = sources.filter(({ name }) => name === chunk.name);
  const [match] = matches;
  if (matches.length !== 1 || !match) return;
  for (const column of columns)
    context.equalities.push({ left: toKey(column, getLevelIndex(context)), right: match.key });
};
