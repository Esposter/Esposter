import type { ESTree } from "@oxlint/plugins";

// A hole or a spread entry ends a run
export const checkIsRunBreak = (entry: ESTree.ArrayExpressionElement): entry is ESTree.SpreadElement | null =>
  entry === null || entry.type === "SpreadElement";
