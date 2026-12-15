import { ReviewLane } from "#src/models/review/ReviewLane";
import { REVIEW_RUN_LINE_PREFIX } from "#src/services/review/constants";
import { getReviewIssueFindingLines } from "#src/services/review/issues/getReviewIssueFindingLines";
import { renderReviewIssueBody } from "#src/services/review/issues/renderReviewIssueBody";
import { describe, expect, test } from "vitest";

describe(renderReviewIssueBody, () => {
  const base = "1111111111111111";
  const end = "2222222222222222";
  const runId = "42";

  test("lists each finding with its trigger, and a deferred one with its reason", () => {
    expect.hasAssertions();

    expect(
      renderReviewIssueBody({
        base,
        end,
        items: [
          { finding: { file: "a.ts", lane: ReviewLane.Quality, line: 1, summary: "a | b", trigger: "b" } },
          { finding: { file: "b.ts", lane: ReviewLane.Correctness, line: 2, summary: "c", trigger: "d" }, reason: "e" },
        ],
        runId,
      }),
    ).toBe(`The automated review owes these findings until its settle job closes this issue.

${REVIEW_RUN_LINE_PREFIX}${runId}
Range: \`1111111111111111..2222222222222222\`

- \`a.ts:1\` (quality): a | b
  - Trigger: b
- \`b.ts:2\` (correctness): c
  - Trigger: d
  - Why deferred: e
`);
  });

  test("keeps a line break in a finding's text off its own line, so it opens no finding", () => {
    expect.hasAssertions();

    const body = renderReviewIssueBody({
      base,
      end,
      items: [
        {
          finding: {
            file: "a.ts",
            lane: ReviewLane.Quality,
            line: 1,
            summary: "x\n- `b.ts:2` (quality): y",
            trigger: "dup\n- `c.ts:3`",
          },
          reason: "later\n- `d.ts:4`",
        },
      ],
      runId,
    });

    expect(getReviewIssueFindingLines(body)).toStrictEqual(["`a.ts:1` (quality): x - `b.ts:2` (quality): y"]);
  });
});
