import type { ESTree } from "@oxlint/plugins";

// Whether a node sits outside a container's source range, so a declaration outside a loop body is not one inside it
export const checkIsOutside = (node: ESTree.Node, container: ESTree.Node): boolean =>
  node.range[1] <= container.range[0] || node.range[0] >= container.range[1];
