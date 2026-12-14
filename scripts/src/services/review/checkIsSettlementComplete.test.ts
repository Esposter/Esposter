import { ReviewSettlementOutcome } from "#src/models/review/ReviewSettlementOutcome";
import { checkIsSettlementComplete } from "#src/services/review/checkIsSettlementComplete";
import { describe, expect, test } from "vitest";

describe(checkIsSettlementComplete, () => {
  test("a second answer to the same finding invalidates the settlement", () => {
    expect.hasAssertions();

    const answer = { index: 0, outcome: ReviewSettlementOutcome.Fixed, reason: "a" };

    expect(checkIsSettlementComplete(1, [answer, { ...answer, outcome: ReviewSettlementOutcome.Refuted }])).toBe(false);
  });
});
