import type { ESTree } from "@oxlint/plugins";

// A top-level `describe.todo(...)`, the placeholder a helper-only test file ends with so Vitest accepts it
export const checkIsTodoSuite = (statement: ESTree.Program["body"][number]): boolean =>
  statement.type === "ExpressionStatement" &&
  statement.expression.type === "CallExpression" &&
  statement.expression.callee.type === "MemberExpression" &&
  statement.expression.callee.object.type === "Identifier" &&
  statement.expression.callee.object.name === "describe" &&
  statement.expression.callee.property.type === "Identifier" &&
  statement.expression.callee.property.name === "todo";
