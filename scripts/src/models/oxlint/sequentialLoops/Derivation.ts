import type { Variable } from "@oxlint/plugins";

// The bindings an await's result reaches inside its loop, and the bindings the loop writes from anything else
export interface Derivation {
  derived: Set<Variable>;
  otherWrites: Set<Variable>;
}
