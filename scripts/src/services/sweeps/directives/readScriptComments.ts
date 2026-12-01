import type { Comment } from "oxc-parser";

import { parseSync } from "oxc-parser";

// The comments of one script, or undefined when the parser reports an error: a file it cannot read would hide the
// Directives it holds, so it is counted as unread rather than as having none
export const readScriptComments = (path: string, text: string): Comment[] | undefined => {
  const result = parseSync(path, text);
  return result.errors.length === 0 ? result.comments : undefined;
};
