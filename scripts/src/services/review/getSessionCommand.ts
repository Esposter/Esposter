import type { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";

import { ReviewProvider, reviewProviderSchema } from "#src/models/review/ReviewProvider";
import { getSessionEnvironment } from "#src/services/review/getSessionEnvironment";
import { ReviewProviderDefinitionMap } from "#src/services/review/ReviewProviderDefinitionMap";
import { InvalidOperationError, omitUndefined, Operation } from "@esposter/shared";

export const getSessionCommand = (role: ReviewSessionRole): { args: string[]; env: NodeJS.ProcessEnv } => {
  const selectedResult = reviewProviderSchema.safeParse(process.env.REVIEW_PROVIDER?.trim() || ReviewProvider.Claude);
  if (!selectedResult.success)
    throw new InvalidOperationError(
      Operation.Read,
      "REVIEW_PROVIDER",
      `expected ${Object.values(ReviewProvider).join(" or ")}`,
    );

  const selected = selectedResult.data;
  const provider = ReviewProviderDefinitionMap[selected].roles.includes(role) ? selected : ReviewProvider.Claude;
  const isSelected = provider === selected;
  const model = isSelected ? process.env.REVIEW_MODEL?.trim() : undefined;
  const effort = isSelected ? process.env.REVIEW_EFFORT?.trim() : undefined;
  if (model?.startsWith("-") || effort?.startsWith("-"))
    throw new InvalidOperationError(Operation.Read, "review settings", "expected a model and effort without CLI flags");

  const { credential, getArguments } = ReviewProviderDefinitionMap[provider];
  return { args: getArguments(role, omitUndefined({ effort, model })), env: getSessionEnvironment(credential) };
};
