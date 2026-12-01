import type { DirectiveScope } from "#src/models/sweeps/directives/DirectiveScope";

// One disable directive read from a file: the rules it names (none for a bare one), its scope and its reason with the
// Whitespace of a wrapped comment collapsed
export interface DirectiveRecord {
  filePath: string;
  reason: string;
  rules: string[];
  scope: DirectiveScope;
}
