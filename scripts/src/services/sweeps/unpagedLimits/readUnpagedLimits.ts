import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { checkIsUnpagedLimit } from "#src/services/sweeps/unpagedLimits/checkIsUnpagedLimit";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The routers and the pagination service, the scope of the `pagination` ledger. A capped read in `server/services` is
// Outside that question, and a test file is never a read the design governs
const PAGINATION_PATHSPECS = ["apps/web/server/trpc", "packages/db/src/services/pagination"];

// Each candidate line as `path:line:text`, the shape `git grep -n` prints, so a reader reads the two the same way
export const readUnpagedLimits = (): string[] =>
  readSweepFilePaths(...PAGINATION_PATHSPECS)
    .filter((path) => !path.includes(".test."))
    .flatMap((path) =>
      readFileSync(resolve(REPOSITORY_ROOT, path), "utf8")
        .split("\n")
        .flatMap((line, index) => (checkIsUnpagedLimit(line) ? [`${path}:${index + 1}:${line}`] : [])),
    );
