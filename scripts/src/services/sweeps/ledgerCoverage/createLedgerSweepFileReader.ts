import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { getGitRecords } from "#src/services/shared/getGitRecords";
import { runGit } from "#src/services/shared/runGit";
import { getOrCreate } from "@esposter/shared";

// Carried sweeps store a day, so find the latest first-parent tree with an author day at or before it.
// Only folder sweeps need a historical tree, and every folder read at the same revision shares one tree listing.
export const createLedgerSweepFileReader = () => {
  const dateCommitMap = new Map<string, string>();
  const commitFilesMap = new Map<string, ReadonlySet<string>>();
  let history: string[][] | undefined;
  return ({ date, sweepCommit }: Pick<LedgerEvent, "date" | "sweepCommit">): ReadonlySet<string> => {
    const commit =
      sweepCommit ??
      getOrCreate(dateCommitMap, date, () => {
        history ??= getGitRecords(runGit(["log", "--first-parent", "--format=%as%x1F%H%x1E"]));
        return history.find(([day = ""]) => day <= date)?.[1] ?? "";
      });
    return getOrCreate(
      commitFilesMap,
      commit,
      () => new Set(commit ? runGit(["ls-tree", "-r", "-z", "--name-only", commit]).split("\0").filter(Boolean) : []),
    );
  };
};
