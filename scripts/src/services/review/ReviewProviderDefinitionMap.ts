import type { ReviewProviderDefinition } from "#src/models/review/ReviewProviderDefinition";

import { ReviewProvider } from "#src/models/review/ReviewProvider";
import { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import { CLAUDE_CODE_PACKAGE } from "#src/services/review/constants";
import { ReviewSessionRoleArgumentsMap } from "#src/services/review/ReviewSessionRoleArgumentsMap";

export const ReviewProviderDefinitionMap: Record<ReviewProvider, ReviewProviderDefinition> = {
  [ReviewProvider.Claude]: {
    credential: "CLAUDE_CODE_OAUTH_TOKEN",
    getArguments: (role, { effort, model }) => [
      CLAUDE_CODE_PACKAGE,
      "-p",
      "--model",
      model || "haiku",
      "--output-format",
      "json",
      ...(effort ? ["--effort", effort] : []),
      ...ReviewSessionRoleArgumentsMap[role],
    ],
    roles: Object.values(ReviewSessionRole),
  },
  [ReviewProvider.Codex]: {
    credential: "CODEX_API_KEY",
    getArguments: (_role, { effort, model }) => [
      "@openai/codex",
      "exec",
      "--ephemeral",
      "--sandbox",
      "read-only",
      ...(model ? ["--model", model] : []),
      ...(effort ? ["-c", `model_reasoning_effort=${JSON.stringify(effort)}`] : []),
      "-",
    ],
    // @TODO: no upstream issue — openai/codex cannot raise findings or fix in CI, so only the reviewer runs
    roles: [ReviewSessionRole.Reviewer],
  },
};
