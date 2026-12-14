import type { ReviewCommit } from "#src/models/review/ReviewCommit";
import type { ReviewRange } from "#src/models/review/ReviewRange";

import { checkIsExcludedPath } from "#src/services/review/checkIsExcludedPath";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";
import { takeOne } from "@esposter/shared";

// Opens each commit's entry in the log: no path or sha holds a NUL, so a path that looks like a sha cannot open one
const COMMIT_MARKER = String.fromCodePoint(0);
// The commits owed, oldest first, along the first-parent line between two refs, each with the paths it changes against
// Its first parent, minus the excluded ones, all from one `git log`. `--ancestry-path` is not used: it combines
// `--first-parent` into an empty list whenever `from` is reached only through a merge's second parent, which is how
// `main` is reached from `ai/queue`, so the combination returns an empty list. `--no-renames` keeps a rename as its two
// Paths, so each side is counted where it lands.
export const readOwedCommits = ({ from, to }: ReviewRange, cwd?: string): ReviewCommit[] =>
  runGit(
    [
      "log",
      "--reverse",
      "--first-parent",
      "--diff-merges=first-parent",
      "--no-renames",
      "--name-only",
      "--format=%x00%H",
      `${from}..${to}`,
    ],
    cwd,
  )
    .split(COMMIT_MARKER)
    .filter(Boolean)
    .map((entry) => {
      const lines = getNonEmptyLines(entry);
      return { files: lines.slice(1).filter((path) => !checkIsExcludedPath(path)), sha: takeOne(lines, 0) };
    });
