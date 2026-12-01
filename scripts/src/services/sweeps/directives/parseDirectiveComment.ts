import type { ParsedDirective } from "#src/models/sweeps/directives/ParsedDirective";
import type { Comment } from "oxc-parser";

import { DirectiveAction } from "#src/models/sweeps/directives/DirectiveAction";
import { DIRECTIVE_REGEX } from "#src/services/sweeps/directives/constants";
import { normaliseReason } from "#src/services/sweeps/directives/normaliseReason";
import { stripCommentGutter } from "#src/services/sweeps/directives/stripCommentGutter";

const REASON_SEPARATOR = "--";
const NOT_FOUND_INDEX = -1;

// A comment that opens with a directive, or undefined for one that only mentions a directive somewhere in its prose
export const parseDirectiveComment = (comment: Comment): ParsedDirective | undefined => {
  const groups = DIRECTIVE_REGEX.exec(stripCommentGutter(comment.value).trimStart())?.groups;
  if (!groups) return undefined;

  const rest = groups.rest ?? "";
  const reasonIndex = rest.indexOf(REASON_SEPARATOR);
  const hasReason = reasonIndex !== NOT_FOUND_INDEX;
  const rulesText = hasReason ? rest.slice(0, reasonIndex) : rest;
  return {
    action: groups.action === DirectiveAction.Disable ? DirectiveAction.Disable : DirectiveAction.Enable,
    lineScoped: groups.suffix !== undefined,
    reason: hasReason ? normaliseReason(rest.slice(reasonIndex + REASON_SEPARATOR.length)) : "",
    rules: rulesText.split(/[\s,]+/u).filter(Boolean),
    tool: groups.tool ?? "",
  };
};
