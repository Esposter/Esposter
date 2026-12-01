import type { ESTree, Reference } from "@oxlint/plugins";

// The reference an identifier of the file makes, when the scope analysis has one for it
export type ReadReference = (node: ESTree.Node) => Reference | undefined;
