import type { ESTree, Variable } from "@oxlint/plugins";

// A place a loop writes a binding: the expression it takes the value from, and the bindings it writes. An update has no
// Source, so it is a write from outside the derived result
export interface WriteSite {
  source?: ESTree.Node;
  targets: Variable[];
}
