import type { ESTree } from "@oxlint/plugins";

// Whether a case's body ends in a break or return, looking through one block around its statements
export const checkHasBreakOrReturn = (caseNode: ESTree.SwitchCase): boolean => {
  const [firstStatement] = caseNode.consequent;
  const statements = firstStatement?.type === "BlockStatement" ? firstStatement.body : caseNode.consequent;
  return statements.some((statement) => statement.type === "BreakStatement" || statement.type === "ReturnStatement");
};
