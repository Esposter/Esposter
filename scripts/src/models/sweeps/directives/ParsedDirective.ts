import type { DirectiveAction } from "#src/models/sweeps/directives/DirectiveAction";

// A directive comment as its text says it, before the file's other directives settle which scope a bare disable has
export interface ParsedDirective {
  action: DirectiveAction;
  lineScoped: boolean;
  reason: string;
  rules: string[];
  tool: string;
}
