import { runGit } from "#src/services/shared/runGit";
import { getChangedPathSetsByDate } from "#src/services/sweeps/ledgerCoverage/getChangedPathSetsByDate";

// The changed paths since each date, from one pass over the history. A bare date is read by git at the current time of
// Day, which drops the commits made earlier that day, so the day starts at midnight. A commit counts by the day it was
// Committed, which is when it reached the tree a sample read
export const readChangedPathSets = (dates: readonly string[]): Map<string, ReadonlySet<string>> => {
  const [earliest] = dates.toSorted();
  if (earliest === undefined) return new Map();

  const commits = runGit(["log", `--since=${earliest}T00:00:00`, "--format=%x00%cs", "--name-only", "--no-renames"])
    .split("\0")
    .slice(1)
    .map((record) => {
      const [date = "", ...paths] = record.split("\n");
      return { date, paths: paths.filter(Boolean) };
    });
  return getChangedPathSetsByDate(commits, dates);
};
