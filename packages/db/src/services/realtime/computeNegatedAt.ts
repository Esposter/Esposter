import { getParenthesisDelta } from "#src/services/realtime/getParenthesisDelta";
import { is, StringChunk } from "drizzle-orm";

// The conditions of one flat chunk array are read against the aliases it declares, by region. A clause keyword in the
// Array sets whether the chunks after it are conditions, so a WHERE's references filter their table and a select list's
// Do not which chunks a `not` negates. Drizzle writes `not (condition)` for a condition, so the chunks inside the
// Parentheses that follow `not (` are negated, and `not column` for a column, so the chunk after a bare `not`
// Is negated.
export const computeNegatedAt = (chunks: unknown[], depths: number[]) => {
  const groupDepths: number[] = [];
  let negatesNext = false;
  return chunks.map((chunk, index) => {
    const depth = depths[index] ?? 0;
    while (groupDepths.length > 0 && depth < (groupDepths.at(-1) ?? 0)) groupDepths.pop();
    const isNegated = negatesNext || groupDepths.length > 0;
    negatesNext = false;
    const text = is(chunk, StringChunk) ? chunk.value : "";
    if (/\bnot\s*\(+\s*$/iu.test(text)) groupDepths.push(depth + getParenthesisDelta(chunk));
    else if (/\bnot\s*$/iu.test(text)) negatesNext = true;
    return isNegated;
  });
};
