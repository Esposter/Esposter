import type { runGhWithBody } from "#src/services/review/issues/runGhWithBody";

import { ReviewSettlementOutcome } from "#src/models/review/ReviewSettlementOutcome";
import { closeSettledIssue } from "#src/services/review/closeSettledIssue";
import { runGh } from "#src/services/shared/runGh";
import { runGit } from "#src/services/shared/runGit";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/review/issues/runGhWithBody"), () => ({ runGhWithBody: vi.fn<typeof runGhWithBody>() }));
vi.mock(import("#src/services/shared/runGh"), () => ({ runGh: vi.fn<typeof runGh>() }));
vi.mock(import("#src/services/shared/runGit"), () => ({ runGit: vi.fn<typeof runGit>() }));

describe(closeSettledIssue, () => {
  test.each([ReviewSettlementOutcome.Fixed, ReviewSettlementOutcome.Recorded])(
    "a finding called %s without a commit stays open",
    (outcome) => {
      expect.hasAssertions();

      vi.mocked(runGit).mockReturnValue("0\n");
      const issue = { body: "- `a:1`", createdAt: new Date(0), number: 1, title: "a" };

      expect(closeSettledIssue(issue, [{ index: 0, outcome, reason: "b" }])).toBe(false);
      expect(runGh).not.toHaveBeenCalled();
    },
  );
});
