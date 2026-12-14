import { getChangedPathSet } from "#src/services/sweeps/ledgerCoverage/getChangedPathSet";

// The paths changed on or after each date, as a set a lookup reads, from commits each with its own day. Commits are
// Taken newest first and added once, so each date's set is its newer neighbour's plus the commits between them
export const getChangedPathSetsByDate = (
  commits: readonly { date: string; paths: readonly string[] }[],
  dates: readonly string[],
): Map<string, ReadonlySet<string>> => {
  const sets = new Map<string, ReadonlySet<string>>();
  const sortedCommits = commits.toSorted((firstCommit, secondCommit) =>
    secondCommit.date.localeCompare(firstCommit.date),
  );
  const running = new Set<string>();
  let commitIndex = 0;
  for (const date of [...new Set(dates)].toSorted().toReversed()) {
    let commit = sortedCommits[commitIndex];
    while (commit !== undefined && commit.date >= date) {
      for (const path of getChangedPathSet(commit.paths)) running.add(path);
      commitIndex++;
      commit = sortedCommits[commitIndex];
    }
    sets.set(date, new Set(running));
  }
  return sets;
};
