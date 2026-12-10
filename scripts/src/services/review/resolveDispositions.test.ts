import { ReviewOutcome } from "#src/models/review/ReviewOutcome";
import { resolveDispositions } from "#src/services/review/resolveDispositions";
import { describe, expect, test } from "vitest";

describe(resolveDispositions, () => {
  const FAILURE_REASON = "a";

  test("defers every finding when the fixer failed", () => {
    expect.hasAssertions();

    expect(resolveDispositions(2, undefined, FAILURE_REASON)).toStrictEqual([
      { index: 0, outcome: ReviewOutcome.Deferred, reason: FAILURE_REASON },
      { index: 1, outcome: ReviewOutcome.Deferred, reason: FAILURE_REASON },
    ]);
  });

  test("defers a finding the fixer did not answer", () => {
    expect.hasAssertions();

    expect(
      resolveDispositions(2, [{ index: 1, outcome: ReviewOutcome.Fixed, reason: "b" }], FAILURE_REASON),
    ).toStrictEqual([
      { index: 0, outcome: ReviewOutcome.Deferred, reason: "the fixer did not answer this finding" },
      { index: 1, outcome: ReviewOutcome.Fixed, reason: "b" },
    ]);
  });
});
