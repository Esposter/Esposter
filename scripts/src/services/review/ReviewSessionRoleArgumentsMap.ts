import { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import { REVIEWER_TOOLS } from "#src/services/review/constants";

// The Claude arguments a role's session gets. A reviewer is print mode with only its read-only tools allowed,
// Which denies every other tool, and the fixer and the settler skip their prompts since they edit and commit
// In their own checkout.
export const ReviewSessionRoleArgumentsMap: Record<ReviewSessionRole, string[]> = {
  [ReviewSessionRole.Fixer]: ["--dangerously-skip-permissions"],
  [ReviewSessionRole.Reviewer]: ["--allowedTools", ...REVIEWER_TOOLS],
  [ReviewSessionRole.Settler]: ["--dangerously-skip-permissions"],
};
