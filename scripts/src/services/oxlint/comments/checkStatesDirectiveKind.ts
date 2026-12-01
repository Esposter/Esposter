import { checkNamesLoopRule } from "#src/services/oxlint/comments/checkNamesLoopRule";
import { checkNamesTrackerReference } from "#src/services/oxlint/comments/checkNamesTrackerReference";
import { checkOpensWithLoopShape } from "#src/services/oxlint/comments/checkOpensWithLoopShape";
import { UPSTREAM_KIND } from "#src/services/oxlint/comments/constants";
import { readDirectiveReason } from "#src/services/oxlint/comments/readDirectiveReason";
import { readReasonKind } from "#src/services/oxlint/comments/readReasonKind";

// The admission form a directive's reason is held to: a `no-await-in-loop` directive opens with a sequential-loops
// Shape, any other opens with one of the four kinds, and an upstream one also names its tracker reference. It is the
// Same check for a script directive and a template one, so the two cannot disagree on what a kind is
export const checkStatesDirectiveKind = (value: string): boolean => {
  const reason = readDirectiveReason(value);
  if (checkNamesLoopRule(value)) return checkOpensWithLoopShape(reason);

  const kind = readReasonKind(reason);
  if (kind === "") return false;
  return kind !== UPSTREAM_KIND || checkNamesTrackerReference(reason);
};
