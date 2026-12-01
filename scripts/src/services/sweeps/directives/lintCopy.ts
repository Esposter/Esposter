import type { LintDiagnostic } from "#src/models/sweeps/directives/LintDiagnostic";

import { CHILD_PROCESS_TIMEOUT_MS, MAX_BUFFER_BYTES } from "#src/services/shared/constants";
import { CENSUS_LINT_NAME, LINT_ARGUMENTS, VITE_PLUS_ENTRY_PATH } from "#src/services/sweeps/directives/constants";
import { parseLintOutput } from "#src/services/sweeps/directives/parseLintOutput";
import { getEnvWithoutPackageBins } from "#src/services/updateNode/getEnvWithoutPackageBins";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { spawnSync } from "@esposter/shared-node/child-process";
import { join } from "node:path";

// The findings of the repository's own lint configuration over the copy, read from its JSON output.
// A run exits non-zero whenever it has findings, so the exit status is not read.
// The output is, and a run that printed no report throws.
// Each rule named is turned on as an error by a command-line flag, which overrides its setting in the configuration.
export const lintCopy = (tree: string, enabledRules: string[] = []): LintDiagnostic[] => {
  const result = spawnSync(
    process.execPath,
    [join(tree, VITE_PLUS_ENTRY_PATH), ...LINT_ARGUMENTS, ...enabledRules.flatMap((rule) => ["-D", rule])],
    {
      cwd: tree,
      encoding: "utf8",
      env: getEnvWithoutPackageBins(process.env),
      maxBuffer: MAX_BUFFER_BYTES,
      timeout: CHILD_PROCESS_TIMEOUT_MS,
    },
  );
  const diagnostics = parseLintOutput(result.stdout);
  // A diagnostic with no rule code is the linter failing to read a file or its configuration, not a finding
  if (diagnostics === undefined || diagnostics.some(({ code }) => code === ""))
    throw new InvalidOperationError(
      Operation.Read,
      CENSUS_LINT_NAME,
      "the lint of the copy did not report its findings, so no counts are printed",
    );
  return diagnostics;
};
