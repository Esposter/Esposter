import type { SQL } from "drizzle-orm";

import { is, StringChunk } from "drizzle-orm";

// A relational query's nested relation is a parenthesised select written into the query's own text, not a builder, so
// It is recognised by the select it opens with
export const checkIsNestedSelect = (chunk: SQL) => {
  const [first] = chunk.queryChunks;
  return is(first, StringChunk) && /^\s*\(\s*select\b/iu.test(first.value);
};
