// @TODO: no upstream issue — openai/codex cannot raise findings or fix in CI, so a PR carries the verdict
import { SnapshotVerdict } from "#src/models/review/SnapshotVerdict";
import { CODEX_REVIEW_AUTHOR, REVIEW_FIX_MATRIX_CAP } from "#src/services/review/constants";
import { getSnapshotVerdict } from "#src/services/review/getSnapshotVerdict";
import { advanceMain } from "#src/services/review/git/advanceMain";
import { getIssueNumber } from "#src/services/review/issues/getIssueNumber";
import { openReviewIssues } from "#src/services/review/issues/openReviewIssues";
import { listReviewIssues } from "#src/services/review/listReviewIssues";
import { readSnapshotFindings } from "#src/services/review/readSnapshotFindings";
import { writeFixIssues } from "#src/services/review/writeFixIssues";
import { MAIN_BRANCH, REMOTE_MAIN_REF, REMOTE_QUEUE_REF } from "#src/services/shared/constants";
import { runGh } from "#src/services/shared/runGh";
import { runGit } from "#src/services/shared/runGit";
import { InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import { z } from "zod";

const snapshotSchema = z.object({
  headRefName: z.string(),
  headRefOid: z.string(),
  isCrossRepository: z.boolean(),
  number: z.int().positive(),
});
const commentsSchema = z.array(z.array(z.object({ body: z.string(), user: z.object({ login: z.string() }) })));
const SNAPSHOT_PREFIX = "ai/review/";
// Only the collector creates these protected refs, after verifying the build. The two commits in the name
// Bind the verdict to the whole diff even when the queue advances while the app reads it.
export const runSnapshotReview = (verifiedTip: string, findingsDirectory: string): string => {
  const base = runGit(["rev-parse", REMOTE_MAIN_REF]).trim();
  const prefix = `${SNAPSHOT_PREFIX}${base}/`;
  const pulls = z
    .array(snapshotSchema)
    .parse(
      jsonDateParse(
        runGh([
          "pr",
          "list",
          "--state",
          "open",
          "--base",
          MAIN_BRANCH,
          "--limit",
          "1000",
          "--json",
          "headRefName,headRefOid,isCrossRepository,number",
        ]),
      ),
    );
  const pending = pulls.filter(
    ({ headRefName, isCrossRepository }) => !isCrossRepository && headRefName.startsWith(prefix),
  );
  const [snapshot] = pending;
  if (pending.length > 1)
    throw new InvalidOperationError(Operation.Read, "review snapshot", "multiple snapshots share the same base");

  if (listReviewIssues().length > 0) return "Open review issues are waiting for settlement.";
  if (!snapshot) {
    if (base === verifiedTip) return "Nothing owed.";
    runGit(["merge-base", "--is-ancestor", base, verifiedTip]);
    runGit(["merge-base", "--is-ancestor", verifiedTip, REMOTE_QUEUE_REF]);
    const branch = `${prefix}${verifiedTip}`;
    runGit(["push", "origin", `${verifiedTip}:refs/heads/${branch}`]);
    const number = getIssueNumber(
      runGh([
        "pr",
        "create",
        "--base",
        MAIN_BRANCH,
        "--head",
        branch,
        "--title",
        `Review queue through ${verifiedTip.slice(0, 12)}`,
        "--body",
        `Review of ${base}..${verifiedTip}. Leave the snapshot unchanged. The collector fast-forwards main. Do not merge through GitHub.`,
      ]).trim(),
    );
    runGh(["pr", "comment", String(number), "--body", "@codex review"]);
    return `Requested a native review of ${verifiedTip} on #${number}.`;
  }

  const { headRefName, headRefOid, number } = snapshot;
  if (headRefName !== `${prefix}${headRefOid}`)
    throw new InvalidOperationError(Operation.Read, "review snapshot", `the head of #${number} changed`);

  runGit(["merge-base", "--is-ancestor", base, headRefOid]);
  runGit(["merge-base", "--is-ancestor", headRefOid, REMOTE_QUEUE_REF]);
  const comments = commentsSchema
    .parse(
      jsonDateParse(
        runGh(["api", `repos/{owner}/{repo}/issues/${number}/comments?per_page=100`, "--paginate", "--slurp"]),
      ),
    )
    .flat();
  if (
    !comments.some(({ body }) => body.trim() === "@codex review") &&
    !comments.some(({ user }) => user.login === CODEX_REVIEW_AUTHOR)
  )
    runGh(["pr", "comment", String(number), "--body", "@codex review"]);

  const verdict = getSnapshotVerdict(
    headRefOid,
    comments.map(({ body, user }) => ({ author: user.login, body })),
  );
  if (!verdict) return `Waiting for a clean native review of ${headRefOid} on #${number}.`;
  if (verdict === SnapshotVerdict.Findings) {
    const findings = readSnapshotFindings(number, headRefOid);
    const issues = openReviewIssues(base, headRefOid, findings, findingsDirectory);
    writeFixIssues(issues.slice(0, REVIEW_FIX_MATRIX_CAP));
    runGh(["pr", "close", String(number)]);
    runGit(["push", "origin", `:refs/heads/${headRefName}`]);
    return `Review #${number} opened ${issues.length} issue(s). The next snapshot must pass before main advances.`;
  }

  if (!advanceMain(headRefOid))
    throw new InvalidOperationError(Operation.Update, MAIN_BRANCH, `the fast-forward to ${headRefOid} failed`);

  return `Advanced main to the clean snapshot ${headRefOid} from #${number}.`;
};
