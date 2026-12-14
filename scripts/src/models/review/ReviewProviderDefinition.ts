import type { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import type { ReviewSessionSettings } from "#src/models/review/ReviewSessionSettings";

// What it takes to run a review session under one provider's CLI. A new provider is one entry of
// `ReviewProviderDefinitionMap` and one secret in the workflow, and nothing in the session code changes
export interface ReviewProviderDefinition {
  // The one secret-shaped variable the session's child keeps from the parent's environment, which its CLI
  // Authenticates with
  credential: string;
  getArguments: (role: ReviewSessionRole, settings: ReviewSessionSettings) => string[];
  // The roles this provider can run. A role outside it runs under Claude, whichever provider the workflow selects
  roles: readonly ReviewSessionRole[];
}
