import type { RunTask } from "#vite/models/RunTask";

import { CacheBase } from "#vite/models/CacheBase";
import { AUTO_TRACKED_PATTERNS, PNPM_STATE_PATTERNS } from "#vite/services/constants";

// A build's cache: the files it reads tracked automatically, less the files it rewrites in its own package, which are
// Resolved from the workspace root as the task belongs to it rather than to the package its `cwd` names.
// Its outputs are the files it writes, tracked automatically, and the files it declares, which a replay restores.
export const createBuildCache = (
  projectPath: string,
  rewrittenPatterns: readonly string[],
  outputPatterns: readonly string[],
): NonNullable<RunTask["cache"]> => {
  const atProject = (pattern: string, prefix = "") => ({
    base: CacheBase.Workspace,
    pattern: `${prefix}${projectPath}/${pattern}`,
  });
  return {
    input: [...AUTO_TRACKED_PATTERNS, ...rewrittenPatterns.map((pattern) => atProject(pattern, "!"))],
    output: [{ auto: true }, ...outputPatterns.map((pattern) => atProject(pattern)), ...PNPM_STATE_PATTERNS],
  };
};
