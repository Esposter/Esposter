import type { RewrittenFile } from "#src/models/format/RewrittenFile";

import { checkIsRewritten } from "#src/services/format/checkIsRewritten";
import { readFormattedSource } from "#src/services/format/readFormattedSource";

// The files of a run the formatter cannot finish, walked one at a time in the order given, each yielded when the
// Formatter would rewrite it. A file it leaves as it is, or has no parser for, is skipped. The walk is lazy, so a
// Caller that writes each file as it is yielded leaves the files before one that throws rewritten
export const walkRewrittenFiles = function* (
  paths: string[],
  repositoryRoot: string,
  mainCheckoutRoot: string,
): Generator<RewrittenFile> {
  for (const path of paths) {
    const source = readFormattedSource(path, repositoryRoot, mainCheckoutRoot);
    if (checkIsRewritten(source)) yield { formatted: source.formatted, path };
  }
};
