import type { ReviewRange } from "#src/models/review/ReviewRange";

import { readOwedCommits } from "#src/services/review/readOwedCommits";
import { COMMIT_ARGUMENTS } from "#src/services/shared/fixtureConstants.test";
import { runGit } from "#src/services/shared/runGit";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(readOwedCommits, () => {
  const getRepositoryPath = setupTemporaryRoot("owed-shas-");

  // `main` is reached from `ai/queue` only through a merge's second parent, so the first-parent line never meets it
  test("reads every commit the queue adds past main, even when main is merged in", () => {
    expect.hasAssertions();

    const repositoryPath = getRepositoryPath();
    runGit(["init", "-q", "-b", "main"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "a"], repositoryPath);
    // Its message differs from the queue's first commit, which shares its parent, so the two are not one object
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "b"], repositoryPath);
    runGit(["checkout", "-q", "-b", "queue", "HEAD~1"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "a"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "merge", "-q", "--no-ff", "-m", "a", "main"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "a"], repositoryPath);

    const range: ReviewRange = { from: "main", to: "queue" };

    expect(readOwedCommits(range, repositoryPath)).toStrictEqual([
      { files: [], sha: runGit(["rev-parse", "queue~2"], repositoryPath).trim() },
      { files: [], sha: runGit(["rev-parse", "queue~1"], repositoryPath).trim() },
      { files: [], sha: runGit(["rev-parse", "queue"], repositoryPath).trim() },
    ]);
  });

  // The paths are each commit's own diff against its first parent, so a commit that changes none still has an entry
  test("reads each commit's changed paths, minus the excluded ones", async () => {
    expect.hasAssertions();

    const repositoryPath = getRepositoryPath();
    runGit(["init", "-q", "-b", "main"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "a"], repositoryPath);
    await writeFile(join(repositoryPath, "a"), "");
    await writeFile(join(repositoryPath, "b"), "");
    await mkdir(join(repositoryPath, "docs", "generated"), { recursive: true });
    await writeFile(join(repositoryPath, "docs", "generated", "c"), "");
    runGit(["add", "."], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "-m", "a"], repositoryPath);
    runGit([...COMMIT_ARGUMENTS, "commit", "-q", "--allow-empty", "-m", "a"], repositoryPath);

    const range: ReviewRange = { from: "HEAD~2", to: "HEAD" };

    expect(readOwedCommits(range, repositoryPath)).toStrictEqual([
      { files: ["a", "b"], sha: runGit(["rev-parse", "HEAD~1"], repositoryPath).trim() },
      { files: [], sha: runGit(["rev-parse", "HEAD"], repositoryPath).trim() },
    ]);
  });
});
