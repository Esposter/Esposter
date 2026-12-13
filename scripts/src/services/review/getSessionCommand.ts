import { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import { SessionCredential } from "#src/models/review/SessionCredential";
import { CLAUDE_CODE_PACKAGE, REVIEWER_TOOLS } from "#src/services/review/constants";
import { getSessionEnvironment } from "#src/services/review/getSessionEnvironment";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The Claude arguments a role's session gets. A reviewer is print mode with only its read-only tools allowed,
// Which denies every other tool, and the fixer and the settler skip their prompts since they edit and commit
// In their own checkout.
const ReviewSessionRoleArgumentsMap: Record<ReviewSessionRole, string[]> = {
  [ReviewSessionRole.Fixer]: ["--dangerously-skip-permissions"],
  [ReviewSessionRole.Reviewer]: ["--allowedTools", ...REVIEWER_TOOLS],
  [ReviewSessionRole.Settler]: ["--dangerously-skip-permissions"],
};

export const getSessionCommand = (role: ReviewSessionRole): { args: string[]; env: NodeJS.ProcessEnv } => {
  const isReviewer = role === ReviewSessionRole.Reviewer;
  const provider = (isReviewer && process.env.REVIEW_PROVIDER?.trim()) || "claude";
  const model = isReviewer ? process.env.REVIEW_MODEL?.trim() : undefined;
  const effort = isReviewer ? process.env.REVIEW_EFFORT?.trim() : undefined;
  if (model?.startsWith("-") || effort?.startsWith("-"))
    throw new InvalidOperationError(Operation.Read, "review settings", "expected a model and effort without CLI flags");
  if (provider === "codex")
    return {
      args: [
        "@openai/codex",
        "exec",
        "--ephemeral",
        "--sandbox",
        "read-only",
        ...(model ? ["--model", model] : []),
        ...(effort ? ["-c", `model_reasoning_effort=${JSON.stringify(effort)}`] : []),
        "-",
      ],
      env: getSessionEnvironment(SessionCredential.CodexApiKey),
    };
  if (provider !== "claude")
    throw new InvalidOperationError(Operation.Read, "REVIEW_PROVIDER", "expected claude or codex");

  return {
    args: [
      CLAUDE_CODE_PACKAGE,
      "-p",
      "--model",
      model || "haiku",
      "--output-format",
      "json",
      ...(effort ? ["--effort", effort] : []),
      ...ReviewSessionRoleArgumentsMap[role],
    ],
    env: getSessionEnvironment(SessionCredential.ClaudeCodeOAuthToken),
  };
};
