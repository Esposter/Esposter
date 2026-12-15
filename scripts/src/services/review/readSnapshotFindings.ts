import type { ReviewFinding } from "#src/models/review/ReviewFinding";

import { ReviewLane } from "#src/models/review/ReviewLane";
import { CODEX_REVIEW_AUTHOR } from "#src/services/review/constants";
import { runGh } from "#src/services/shared/runGh";
import { InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import { z } from "zod";

const lineSchema = z.preprocess((value) => value ?? undefined, z.int().positive().optional());
const commentsSchema = z.array(
  z.array(
    z.object({
      body: z.string(),
      commit_id: z.string(),
      html_url: z.string(),
      in_reply_to_id: z.number().optional(),
      line: lineSchema,
      original_line: lineSchema,
      path: z.string(),
      user: z.object({ login: z.string() }),
    }),
  ),
);

export const readSnapshotFindings = (number: number, head: string): ReviewFinding[] => {
  const listed = commentsSchema.safeParse(
    jsonDateParse(
      runGh(["api", `repos/{owner}/{repo}/pulls/${number}/comments?per_page=100`, "--paginate", "--slurp"]),
    ),
  );
  if (!listed.success)
    throw new InvalidOperationError(
      Operation.Read,
      "snapshot findings",
      `#${number} comments do not parse: ${listed.error.message}`,
    );

  const comments = listed.data
    .flat()
    .filter(
      (comment) => comment.user.login === CODEX_REVIEW_AUTHOR && comment.commit_id === head && !comment.in_reply_to_id,
    );
  if (comments.length === 0)
    throw new InvalidOperationError(
      Operation.Read,
      "snapshot findings",
      `#${number} has findings but no matching inline comments`,
    );

  return comments.map((comment) => ({
    file: comment.path,
    lane: ReviewLane.Correctness,
    // A file-level finding has no line, so its link identifies the whole file.
    line: comment.line ?? comment.original_line ?? 1,
    summary: comment.html_url,
    trigger: comment.body,
  }));
};
