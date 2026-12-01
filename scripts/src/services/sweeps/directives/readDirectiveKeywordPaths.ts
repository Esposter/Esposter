import { GIT_GREP_NO_MATCH_STATUS } from "#src/services/shared/constants";
import { spawnGit } from "#src/services/shared/spawnGit";
import { CENSUS_EXPORT_NAME, DIRECTIVE_KEYWORD_PATTERN } from "#src/services/sweeps/directives/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

const COMMITTED_PREFIX = "HEAD:";

// The committed files whose text names a directive keyword, since only those are rewritten in the copy
export const readDirectiveKeywordPaths = (root: string): string[] => {
  const result = spawnGit(["grep", "-lIz", "-E", DIRECTIVE_KEYWORD_PATTERN, "HEAD", "--"], root);
  if (result.status === GIT_GREP_NO_MATCH_STATUS) return [];
  if (result.status !== 0)
    throw new InvalidOperationError(Operation.Read, CENSUS_EXPORT_NAME, `git grep failed: ${result.stderr}`);
  return result.stdout
    .split("\0")
    .filter(Boolean)
    .map((entry) => entry.slice(COMMITTED_PREFIX.length));
};
