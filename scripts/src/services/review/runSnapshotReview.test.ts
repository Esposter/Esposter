import type { readSnapshotFindings } from "#src/services/review/readSnapshotFindings";

import { getSnapshotVerdict } from "#src/services/review/getSnapshotVerdict";
import { advanceMain } from "#src/services/review/git/advanceMain";
import { openReviewIssues } from "#src/services/review/issues/openReviewIssues";
import { listReviewIssues } from "#src/services/review/listReviewIssues";
import { runSnapshotReview } from "#src/services/review/runSnapshotReview";
import { writeFixIssues } from "#src/services/review/writeFixIssues";
import { runGh } from "#src/services/shared/runGh";
import { runGit } from "#src/services/shared/runGit";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/review/getSnapshotVerdict"), () => ({
  getSnapshotVerdict: vi.fn<typeof getSnapshotVerdict>(),
}));
vi.mock(import("#src/services/review/git/advanceMain"), () => ({ advanceMain: vi.fn<typeof advanceMain>() }));
vi.mock(import("#src/services/review/issues/openReviewIssues"), () => ({
  openReviewIssues: vi.fn<typeof openReviewIssues>(),
}));
vi.mock(import("#src/services/review/listReviewIssues"), () => ({
  listReviewIssues: vi.fn<typeof listReviewIssues>(),
}));
vi.mock(import("#src/services/review/readSnapshotFindings"), () => ({
  readSnapshotFindings: vi.fn<typeof readSnapshotFindings>().mockReturnValue([]),
}));
vi.mock(import("#src/services/review/writeFixIssues"), () => ({ writeFixIssues: vi.fn<typeof writeFixIssues>() }));
vi.mock(import("#src/services/shared/runGh"), () => ({ runGh: vi.fn<typeof runGh>() }));
vi.mock(import("#src/services/shared/runGit"), () => ({ runGit: vi.fn<typeof runGit>() }));

describe(runSnapshotReview, () => {
  const snapshot = { headRefName: "ai/review/a/b", headRefOid: "b", isCrossRepository: false, number: 1 };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(runGit).mockReturnValue("a");
    vi.mocked(listReviewIssues).mockReturnValue([]);
    vi.mocked(runGh)
      .mockReturnValueOnce(JSON.stringify([snapshot]))
      .mockReturnValueOnce("[]");
  });

  test("only the reviewed head advances when a later push arrives", () => {
    expect.hasAssertions();

    vi.mocked(getSnapshotVerdict).mockReturnValue("clean");
    vi.mocked(advanceMain).mockReturnValue(true);
    runSnapshotReview("c", "");

    expect(advanceMain).toHaveBeenCalledExactlyOnceWith("b");
  });

  test("a newer push leaves the review in flight", () => {
    expect.hasAssertions();

    vi.mocked(getSnapshotVerdict).mockReturnValue(undefined);
    runSnapshotReview("c", "");

    expect(advanceMain).not.toHaveBeenCalled();
    expect(runGit).not.toHaveBeenCalledWith(expect.arrayContaining(["push"]));
  });

  test("findings reach the fix matrix before the snapshot retires", () => {
    expect.hasAssertions();

    vi.mocked(getSnapshotVerdict).mockReturnValue("findings");
    vi.mocked(openReviewIssues).mockReturnValue([2]);
    runSnapshotReview("c", "");

    expect(writeFixIssues).toHaveBeenCalledExactlyOnceWith([2]);
    expect(advanceMain).not.toHaveBeenCalled();
  });
});
