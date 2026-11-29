import { walkRewriteRuns } from "#src/services/format/walkRewriteRuns";
import { writeFormatted } from "#src/services/format/writeFormatted";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// Formats each given file in place and returns how many it rewrote. A file that is already as the formatter writes it
// Is left alone, so its mtime does not move. Oxfmt runs once per run of paths rather than once per file. A run it
// Cannot finish is formatted one file at a time, writing each as it goes, so the first file that stops it is the one
// Named, and the files before it are rewritten as they were before runs. A component is vize's, which oxfmt ignores,
// So it is formatted one file at a time too
export const formatFiles = (repositoryPaths: string[], repositoryRoot: string, mainCheckoutRoot: string): number => {
  let rewrittenCount = 0;
  for (const run of walkRewriteRuns(repositoryPaths, repositoryRoot, mainCheckoutRoot))
    if ("paths" in run) {
      if (run.paths.length > 0) writeFormatted(run.paths, repositoryRoot, mainCheckoutRoot);
      rewrittenCount += run.paths.length;
    } else
      for (const { formatted, path } of run.files) {
        writeFileSync(join(repositoryRoot, path), formatted);
        rewrittenCount += 1;
      }
  return rewrittenCount;
};
