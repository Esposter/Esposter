import { ReviewProvider, reviewProviderSchema } from "#src/models/review/ReviewProvider";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The provider the REVIEW_PROVIDER workflow variable names, Claude when it is unset
export const readReviewProvider = (): ReviewProvider => {
  const result = reviewProviderSchema.safeParse(process.env.REVIEW_PROVIDER?.trim() || ReviewProvider.Claude);
  if (result.success) return result.data;

  throw new InvalidOperationError(
    Operation.Read,
    "REVIEW_PROVIDER",
    `expected ${Object.values(ReviewProvider).join(" or ")}`,
  );
};
