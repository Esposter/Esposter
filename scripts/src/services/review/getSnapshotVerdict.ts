import { SnapshotVerdict } from "#src/models/review/SnapshotVerdict";
import { CODEX_REVIEW_AUTHOR } from "#src/services/review/constants";
import { getResult, jsonDateParse } from "@esposter/shared";
import { z } from "zod";

const SUMMARY_REGEX =
  /^<!-- codex-pull-request-review-summary -->\r?\n<!-- codex-review-state:v1 (?<state>[^\r\n]+) -->/u;
const summarySchema = z.object({
  code_review: z.object({
    commit_sha: z.string(),
    has_any_findings: z.boolean(),
    has_unresolved_findings: z.boolean(),
    status: z.literal("completed"),
  }),
});
// Only a versioned summary from the GitHub App can certify a snapshot. A receipt, a reaction or an unknown
// Summary format leaves it pending.
export const getSnapshotVerdict = (
  head: string,
  comments: { author: string; body: string }[],
): SnapshotVerdict | undefined => {
  const summaries = comments.filter(
    ({ author, body }) =>
      author === CODEX_REVIEW_AUTHOR && body.startsWith("<!-- codex-pull-request-review-summary -->"),
  );
  const [summary] = summaries;
  if (summaries.length !== 1 || !summary) return undefined;
  const state = SUMMARY_REGEX.exec(summary.body)?.groups?.state;
  if (!state) return undefined;
  const review = getResult(() => summarySchema.parse(jsonDateParse(state))).match(
    (value) => value.code_review,
    // A running review and an unknown version both lack a completed verdict.
    () => undefined,
  );
  if (review?.commit_sha !== head) return undefined;
  return review.has_any_findings || review.has_unresolved_findings ? SnapshotVerdict.Findings : SnapshotVerdict.Clean;
};
