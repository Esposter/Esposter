import type { SettleOutcome } from "#src/models/review/SettleOutcome";

import { ReviewSessionLimitedError } from "#src/models/review/ReviewSessionLimitedError";
import { ReviewSettlementOutcome } from "#src/models/review/ReviewSettlementOutcome";
import { checkIsHeldByLiveRun } from "#src/services/review/checkIsHeldByLiveRun";
import { closeSettledIssue } from "#src/services/review/closeSettledIssue";
import { REVIEW_SETTLE_DEADLINE } from "#src/services/review/constants";
import { countOutcome } from "#src/services/review/countOutcome";
import { dispatchReview } from "#src/services/review/dispatchReview";
import { getRunJobs } from "#src/services/review/getRunJobs";
import { assertCheckoutIsDisposable } from "#src/services/review/git/assertCheckoutIsDisposable";
import { checkoutQueue } from "#src/services/review/git/checkoutQueue";
import { fetchRemote } from "#src/services/review/git/fetchRemote";
import { getReviewIssueRunId } from "#src/services/review/issues/getReviewIssueRunId";
import { runGhWithBody } from "#src/services/review/issues/runGhWithBody";
import { listReviewIssues } from "#src/services/review/listReviewIssues";
import { runSettler } from "#src/services/review/runSettler";
import { startRunnerResourceHeartbeat } from "#src/services/review/startRunnerResourceHeartbeat";
import { writeReviewSummary } from "#src/services/review/writeReviewSummary";
import { getResult, getResultAsync } from "@esposter/shared";

// Settles every open review issue one at a time, oldest first. Each settler starts clean on the queue's latest tip, and
// Its commits land before the next one starts, so settlers never conflict with each other. An issue a fixer may still
// Be On is left for a later settle job. A usage limit stops the loop, and every issue not yet settled stays open for
// The next run. The deadline stops it too, and then the run dispatches the next one, since no push may follow.
export const runReviewSettle = async (): Promise<void> => {
  const deadline = Date.now() + REVIEW_SETTLE_DEADLINE.total("milliseconds");
  const currentRunId = process.env.GITHUB_RUN_ID ?? "";
  const rows = ["## Settle", "", "| Issue | Fixed | Recorded | Refuted | Result |", "| --- | --- | --- | --- | --- |"];
  let isLimited = false;
  let isPastDeadline = false;
  startRunnerResourceHeartbeat();
  fetchRemote();
  assertCheckoutIsDisposable();
  for (const [index, issue] of listReviewIssues().entries()) {
    if (isLimited) break;
    if (Date.now() >= deadline) {
      isPastDeadline = true;
      break;
    }

    const issueRunId = getReviewIssueRunId(issue.body);
    if (checkIsHeldByLiveRun(issue.number, issueRunId, currentRunId, getRunJobs)) {
      rows.push(`| #${issue.number} | | | | held by run ${issueRunId} |`);
      continue;
    }
    // The first settler starts on the tip fetched above, and each one after it on the tip the one before it landed on
    if (index > 0) fetchRemote();
    checkoutQueue();

    console.info(`settler on #${issue.number}`);
    // Each settler starts clean on the tip the one before it landed on, so no two settlers conflict
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Each step reads the last: each settler starts on
       the queue's tip */
    const outcome: SettleOutcome = await getResultAsync(() => runSettler(issue)).match(
      (dispositions): SettleOutcome => ({ dispositions }),
      (error): SettleOutcome => ({ error }),
    );
    if (!("dispositions" in outcome)) {
      if (outcome.error instanceof ReviewSessionLimitedError) {
        isLimited = true;
        rows.push(`| #${issue.number} | | | | limited, left open |`);
        continue;
      }
      console.error(`settler on #${issue.number} failed: ${outcome.error.message}`);
      runGhWithBody(
        ["issue", "comment", String(issue.number)],
        `The settler failed, so this issue stays open for the next run.\n\n${outcome.error.message}`,
      );
      process.exitCode = 1;
      rows.push(`| #${issue.number} | | | | failed, left open |`);
      continue;
    }

    const { dispositions } = outcome;
    const isClosed = closeSettledIssue(issue, dispositions);
    if (!isClosed) process.exitCode = 1;
    const result = isClosed ? "closed" : "left open";
    rows.push(
      `| #${issue.number} | ${countOutcome(dispositions, ReviewSettlementOutcome.Fixed)} | ${countOutcome(dispositions, ReviewSettlementOutcome.Recorded)} | ${countOutcome(dispositions, ReviewSettlementOutcome.Refuted)} | ${result} |`,
    );
  }
  if (isLimited)
    rows.push("", "Claude's usage limit stopped the settle job, so every issue not yet settled stays open.");
  if (isPastDeadline)
    rows.push(
      "",
      getResult(dispatchReview).match(
        () => "The deadline stopped the settle job, so the next run is dispatched for the issues left open.",
        (error) => {
          process.exitCode = 1;
          return `The deadline stopped the settle job, and the next run was not dispatched: ${error.message}`;
        },
      ),
    );
  writeReviewSummary(rows);
};
