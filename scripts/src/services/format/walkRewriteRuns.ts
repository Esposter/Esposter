import type { RewriteRun } from "#src/models/format/RewriteRun";

import { checkIsComponentPath } from "#src/services/format/checkIsComponentPath";
import { chunkPaths } from "#src/services/format/chunkPaths";
import { listDifferent } from "#src/services/format/listDifferent";
import { readFormattableText } from "#src/services/format/readFormattableText";
import { walkRewrittenFiles } from "#src/services/format/walkRewrittenFiles";

// The runs of the given paths the formatter would rewrite, in order, over the paths it formats. Components come
// First, as one run walked a file at a time, since vize formats them and oxfmt ignores them. Each chunk of the rest
// That fits one formatter command is one run of the paths it would rewrite, unless the formatter cannot finish the
// Chunk, and then the chunk is walked a file at a time, so the first file that stops it is the one named
export const walkRewriteRuns = function* (
  repositoryPaths: string[],
  repositoryRoot: string,
  mainCheckoutRoot: string,
): Generator<RewriteRun> {
  const formattablePaths = repositoryPaths.filter((path) => readFormattableText(path, repositoryRoot) !== undefined);
  yield {
    files: walkRewrittenFiles(
      formattablePaths.filter((path) => checkIsComponentPath(path)),
      repositoryRoot,
      mainCheckoutRoot,
    ),
  };
  for (const chunk of chunkPaths(formattablePaths.filter((path) => !checkIsComponentPath(path)))) {
    const unformattedPaths = listDifferent(chunk, repositoryRoot, mainCheckoutRoot);
    if (unformattedPaths === undefined) yield { files: walkRewrittenFiles(chunk, repositoryRoot, mainCheckoutRoot) };
    else yield { paths: unformattedPaths };
  }
};
