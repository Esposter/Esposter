import type { ESTree } from "@oxlint/plugins";

// Whether a node is the object a member expression reads from, so a member write mutates the binding it names
export const checkIsMemberObject = (node: ESTree.Node): boolean => {
  const { parent } = node;
  return parent?.type === "MemberExpression" && parent.object === node;
};
