import type { DerivedSubquery } from "#src/models/realtime/DerivedSubquery";
import type { ReadContext } from "#src/models/realtime/ReadContext";

import { checkIsNestedSelect } from "#src/services/realtime/checkIsNestedSelect";
import { checkIsStatementLike } from "#src/services/realtime/checkIsStatementLike";
import { declareOccurrence } from "#src/services/realtime/declareOccurrence";
import { enterLevel } from "#src/services/realtime/enterLevel";
import { findFirstTable } from "#src/services/realtime/findFirstTable";
import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { getDerivedSources } from "#src/services/realtime/getDerivedSources";
import { getOwnFieldValues } from "#src/services/realtime/getOwnFieldValues";
import { getTableName, is, SQL, Subquery, Table } from "drizzle-orm";

// Every chunk of a statement is walked: its text's sibling chunks are read as conditions, and a nested statement or
// Subquery is walked as its own level
export const walkChunk = (
  chunk: unknown,
  context: ReadContext,
  walkSiblings: (chunks: unknown[], parent: ReadContext) => void,
): void => {
  if (Array.isArray(chunk)) {
    const chunks: unknown[] = chunk;
    walkSiblings(chunks, context);
  } else if (is(chunk, SQL))
    walkSiblings(chunk.queryChunks, checkIsNestedSelect(chunk) ? enterLevel(context) : context);
  else if (is(chunk, Table)) declareOccurrence(context, getTableName(chunk), getTableName(getBaseTable(chunk)));
  else if (is(chunk, Subquery)) {
    const base = findFirstTable(chunk._.sql);
    const subquery: DerivedSubquery = {
      alias: chunk._.alias,
      selectedFields: getOwnFieldValues(chunk._.selectedFields),
      sources: [],
      ...(base ? { base } : {}),
    };
    context.derived.set(chunk._.alias, subquery);
    const inner = enterLevel(context);
    walkChunk(chunk._.sql, inner, walkSiblings);
    subquery.sources = getDerivedSources(subquery, inner);
  } else if (checkIsStatementLike(chunk)) walkChunk(chunk.getSQL(), enterLevel(context), walkSiblings);
};
