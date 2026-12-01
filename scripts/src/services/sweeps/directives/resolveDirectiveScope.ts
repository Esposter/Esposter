import type { ParsedDirective } from "#src/models/sweeps/directives/ParsedDirective";

import { DirectiveAction } from "#src/models/sweeps/directives/DirectiveAction";
import { DirectiveScope } from "#src/models/sweeps/directives/DirectiveScope";

// A line-scoped disable covers its line; a bare one covers the block an enable of its tool closes, or else the file
export const resolveDirectiveScope = (directive: ParsedDirective, following: ParsedDirective[]): DirectiveScope => {
  if (directive.lineScoped) return DirectiveScope.Line;

  const isClosed = following.some(({ action, tool }) => action === DirectiveAction.Enable && tool === directive.tool);
  return isClosed ? DirectiveScope.Block : DirectiveScope.File;
};
