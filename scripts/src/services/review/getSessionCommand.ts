import { ReviewProvider } from "#src/models/review/ReviewProvider";
import { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import { SessionCredential } from "#src/models/review/SessionCredential";
import { CLAUDE_CODE_PACKAGE } from "#src/services/review/constants";
import { getSessionEnvironment } from "#src/services/review/getSessionEnvironment";
import { ReviewSessionRoleArgumentsMap } from "#src/services/review/ReviewSessionRoleArgumentsMap";
import { InvalidOperationError, Operation } from "@esposter/shared";

export const getSessionCommand = (role: ReviewSessionRole): { args: string[]; env: NodeJS.ProcessEnv } => {
  const selected = process.env.REVIEW_PROVIDER?.trim() || ReviewProvider.Claude;
  const provider = role === ReviewSessionRole.Reviewer ? selected : ReviewProvider.Claude;
  const model = provider === selected ? process.env.REVIEW_MODEL?.trim() : undefined;
  const effort = provider === selected ? process.env.REVIEW_EFFORT?.trim() : undefined;
  if (model?.startsWith("-") || effort?.startsWith("-"))
    throw new InvalidOperationError(Operation.Read, "review settings", "expected a model and effort without CLI flags");
  if (provider === ReviewProvider.Codex)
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
  if (provider !== ReviewProvider.Claude)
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
