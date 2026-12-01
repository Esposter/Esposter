import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";

// One more directive reaching its scope, counted into the scopes it has already reached
export const addDirectiveToCount = (count: DirectiveScopeCount, directive: DirectiveRecord): DirectiveScopeCount => ({
  ...count,
  [directive.scope]: count[directive.scope] + 1,
  total: count.total + 1,
});
