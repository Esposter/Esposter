import type { Context, ESTree } from "@oxlint/plugins";

// A key by its source text, so a literal key keeps its quotes, and an entry that is not an array by its source text
export const computeEntryKey = (context: Context, entry: ESTree.Expression): string => {
  if (entry.type !== "ArrayExpression") return context.sourceCode.getText(entry);
  const [key] = entry.elements;
  if (key) return context.sourceCode.getText(key);
  else return "undefined";
};
