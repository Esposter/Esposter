import { GIT_GREP_NO_MATCH_STATUS, REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { spawnGit } from "#src/services/shared/spawnGit";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The lines `git grep` prints for `args`, which follow the `grep` subcommand. Nothing matching is an empty answer,
// Since git exits with its no-match status for that, and any other failure throws with git's own message
export const readGitGrepLines = (args: string[], cwd: string = REPOSITORY_ROOT): string[] => {
  const { status, stderr, stdout } = spawnGit(["grep", ...args], cwd);
  if (status === GIT_GREP_NO_MATCH_STATUS) return [];
  if (status !== 0) throw new InvalidOperationError(Operation.Read, "git grep", stderr);

  return getNonEmptyLines(stdout);
};
