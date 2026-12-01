import type { ESTree } from "@oxlint/plugins";

// The statements whose body, and whose test or update, run once per iteration
export type LoopStatement =
  | ESTree.DoWhileStatement
  | ESTree.ForInStatement
  | ESTree.ForOfStatement
  | ESTree.ForStatement
  | ESTree.WhileStatement;
