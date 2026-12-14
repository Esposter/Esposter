import { z } from "zod";

// The CLI a reviewer's session runs under, named by the REVIEW_PROVIDER workflow variable
export const ReviewProvider = { Claude: "claude", Codex: "codex" } as const;
export type ReviewProvider = (typeof ReviewProvider)[keyof typeof ReviewProvider];

export const reviewProviderSchema = z.enum(ReviewProvider) satisfies z.ZodType<ReviewProvider>;
