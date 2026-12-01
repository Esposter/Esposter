import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { Comment } from "oxc-parser";

import { DirectiveAction } from "#src/models/sweeps/directives/DirectiveAction";
import { parseDirectiveComment } from "#src/services/sweeps/directives/parseDirectiveComment";
import { resolveDirectiveScope } from "#src/services/sweeps/directives/resolveDirectiveScope";

// The disable directives of one file in the order they are written, each with the scope its later enables settle
export const readFileDirectives = (filePath: string, comments: Comment[]): DirectiveRecord[] => {
  const parsedDirectives = comments.flatMap((comment) => {
    const directive = parseDirectiveComment(comment);
    return directive ? [directive] : [];
  });
  return parsedDirectives.flatMap((directive, index) =>
    directive.action === DirectiveAction.Disable
      ? [
          {
            filePath,
            reason: directive.reason,
            rules: directive.rules,
            scope: resolveDirectiveScope(directive, parsedDirectives.slice(index + 1)),
          },
        ]
      : [],
  );
};
