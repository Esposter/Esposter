import { Column, is, SQL } from "drizzle-orm";

// The columns a part reads, in the order it reads them. A column reads itself, and an SQL expression reads the columns
// It interpolates, so a predicate or an expression index is named by the columns it is written over
export const getReadColumns = (chunk: unknown): Column[] => {
  if (is(chunk, Column)) return [chunk];
  if (is(chunk, SQL)) return chunk.queryChunks.flatMap((queryChunk) => getReadColumns(queryChunk));
  return [];
};
