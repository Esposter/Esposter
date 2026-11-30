import type { IndexBuilder, IndexColumn } from "drizzle-orm/sqlite-core";

import { Column, is, SQL } from "drizzle-orm";
import { index, uniqueIndex } from "drizzle-orm/sqlite-core";

// The columns a part reads, in the order it reads them. A column reads itself, and an SQL expression reads the columns
// It interpolates, so a predicate or an expression index is named by the columns it is written over
const getReadColumns = (chunk: unknown): Column[] => {
  if (is(chunk, Column)) return [chunk];
  if (is(chunk, SQL)) return chunk.queryChunks.flatMap((queryChunk) => getReadColumns(queryChunk));
  return [];
};

// Declares an index named from the columns it reads, so the name cannot drift from them. The name is the table's bare
// Noun, then each column the parts and the predicate read once and in order, then the kind. The pattern is the naming
// Rule in the drizzle skill's references/table-constraints.md
export const createIndex = (
  table: string,
  columns: [IndexColumn, ...IndexColumn[]],
  { unique = false, where }: { unique?: boolean; where?: SQL } = {},
): IndexBuilder => {
  const readColumnNames = [...columns, ...(where ? [where] : [])]
    .flatMap((part) => getReadColumns(part))
    .map((column) => column.name);
  const name = `${table}_${[...new Set(readColumnNames)].join("_")}_${unique ? "unique" : "index"}`;
  const builder = (unique ? uniqueIndex : index)(name).on(...columns);
  return where ? builder.where(where) : builder;
};
