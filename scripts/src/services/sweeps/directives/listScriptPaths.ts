import { runGit } from "#src/services/shared/runGit";
import { SCRIPT_PATH_REGEX } from "#src/services/sweeps/directives/constants";

// The committed script and component files, which are the only files a directive is read from
export const listScriptPaths = (root: string): string[] =>
  runGit(["ls-tree", "-r", "-z", "--name-only", "HEAD"], root)
    .split("\0")
    .filter((path) => SCRIPT_PATH_REGEX.test(path));
