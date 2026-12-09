import type { ESTree } from "@oxlint/plugins";

// Whether a value read from a node's field is a node, which a field holding an array or a scalar may be
export const checkIsNode = (value: unknown): value is ESTree.Node =>
  typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
