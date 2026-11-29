import type { ChangedFile } from "#src/models/queue/ChangedFile";

import { ChangeStatus } from "#src/models/queue/ChangeStatus";
import { walkRewriteRuns } from "#src/services/format/walkRewriteRuns";

// The changed files the repository's formatters would rewrite, in the order given. A file type neither has a parser
// For is skipped, as the pre-commit hook skips it. A file one cannot parse stops the check with the formatter's own
// Message, since that is a file no format can fix. A deleted file is not read
export const readUnformattedPaths = (
  changedFiles: ChangedFile[],
  repositoryRoot: string,
  mainCheckoutRoot: string,
): string[] => {
  const paths = changedFiles.filter(({ status }) => status !== ChangeStatus.Deleted).map(({ path }) => path);
  const unformattedPaths = new Set<string>();
  for (const run of walkRewriteRuns(paths, repositoryRoot, mainCheckoutRoot)) {
    const runPaths = "paths" in run ? run.paths : Array.from(run.files, ({ path }) => path);
    for (const path of runPaths) unformattedPaths.add(path);
  }
  return paths.filter((path) => unformattedPaths.has(path));
};
