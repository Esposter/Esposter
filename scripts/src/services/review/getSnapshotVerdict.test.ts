import { CODEX_REVIEW_AUTHOR } from "#src/services/review/constants";
import { getSnapshotVerdict } from "#src/services/review/getSnapshotVerdict";
import { describe, expect, test } from "vitest";

describe(getSnapshotVerdict, () => {
  const author = CODEX_REVIEW_AUTHOR;
  const head = "a";
  const clean = { commit_sha: head, has_any_findings: false, has_unresolved_findings: false, status: "completed" };
  const summary = (review: object) => ({
    author,
    body: `<!-- codex-pull-request-review-summary -->\n<!-- codex-review-state:v1 ${JSON.stringify({ code_review: review })} -->`,
  });

  test("requires a single app summary for the reviewed commit", () => {
    expect.hasAssertions();

    const comment = summary(clean);

    expect(getSnapshotVerdict(head, [comment])).toBe("clean");
    expect(getSnapshotVerdict("b", [comment])).toBeUndefined();
    expect(getSnapshotVerdict(head, [{ ...comment, author: "b" }])).toBeUndefined();
    expect(getSnapshotVerdict(head, [comment, comment])).toBeUndefined();
    expect(getSnapshotVerdict(head, [])).toBeUndefined();
  });

  test("a completed review with findings cannot advance main", () => {
    expect.hasAssertions();

    expect(getSnapshotVerdict(head, [summary({ ...clean, has_any_findings: true })])).toBe("findings");
    expect(getSnapshotVerdict(head, [summary({ ...clean, has_unresolved_findings: true })])).toBe("findings");
  });

  test.each([{ status: "running" }, { has_any_findings: null }])("rejects a snapshot with %o", (change) => {
    expect.hasAssertions();

    expect(getSnapshotVerdict(head, [summary({ ...clean, ...change })])).toBeUndefined();
  });
});
