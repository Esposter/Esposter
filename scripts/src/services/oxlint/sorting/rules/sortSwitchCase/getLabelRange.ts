import type { Context, ESTree } from "@oxlint/plugins";

// A case's label runs from the case keyword through the colon that ends it, found after the test, so a parenthesized
// Test is read whole
export const getLabelRange = (context: Context, caseNode: ESTree.SwitchCase): [number, number] | undefined => {
  const { sourceCode } = context;
  const labelEnd = caseNode.test ?? sourceCode.getFirstToken(caseNode);
  const colon = labelEnd && sourceCode.getTokenAfter(labelEnd, (token) => token.value === ":");
  return colon ? [caseNode.range[0], colon.range[1]] : undefined;
};
