import type { ESTree } from "@oxlint/plugins";

// The expression an attribute's value evaluates, when it is written in braces
export const computeJsxEvaluated = (attribute: ESTree.JSXAttribute): ESTree.Node | undefined =>
  attribute.value?.type === "JSXExpressionContainer" ? attribute.value.expression : undefined;
