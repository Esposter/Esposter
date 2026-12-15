import { REVIEW_RUN_LINE_PREFIX } from "#src/services/review/constants";

const RUN_LINE_REGEX = new RegExp(`^${REVIEW_RUN_LINE_PREFIX}(?<runId>\\d+)$`, "mu");
// The workflow run that opened or last rewrote an issue, from its `Run:` line. Empty when the body has none, as an
// Issue A person opened has none.
export const getReviewIssueRunId = (body: string): string => RUN_LINE_REGEX.exec(body)?.groups?.runId ?? "";
