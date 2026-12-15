import type { CensusReport } from "#src/models/sweeps/directives/CensusReport";

import { runGit } from "#src/services/shared/runGit";
import { buildCopy } from "#src/services/sweeps/directives/buildCopy";
import { COPY_DIRECTORY_PREFIX } from "#src/services/sweeps/directives/constants";
import { lintCopy } from "#src/services/sweeps/directives/lintCopy";
import { listScriptPaths } from "#src/services/sweeps/directives/listScriptPaths";
import { neutraliseDirectives } from "#src/services/sweeps/directives/neutraliseDirectives";
import { probeOffEntries } from "#src/services/sweeps/directives/probeOffEntries";
import { rankReasons } from "#src/services/sweeps/directives/rankReasons";
import { readDirectives } from "#src/services/sweeps/directives/readDirectives";
import { readScriptFiles } from "#src/services/sweeps/directives/readScriptFiles";
import { readSelectorBanEntries } from "#src/services/sweeps/directives/readSelectorBanEntries";
import { removeCopy } from "#src/services/sweeps/directives/removeCopy";
import { tallyDirectives } from "#src/services/sweeps/directives/tallyDirectives";
import { tallyFindings } from "#src/services/sweeps/directives/tallyFindings";
import { withFinalizer } from "@esposter/shared";
import { TEMP_ROOT } from "@esposter/shared-node/cache";
import { mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";

// The census of the committed tree under the root: its directives, what each rule finds once they are removed.
// The reasons that repeat, and what each off rule would find.
// The copy it lints is built under the copy parent, and removed on exit whether the census finishes or fails.
export const readDirectiveCensus = (root: string, copyParent: string = TEMP_ROOT): CensusReport => {
  const commit = runGit(["rev-parse", "HEAD"], root).trim();
  mkdirSync(copyParent, { recursive: true });
  const base = mkdtempSync(join(copyParent, COPY_DIRECTORY_PREFIX));
  return withFinalizer(
    () => {
      const tree = buildCopy(root, base);
      const { directives, unparsedPaths } = readDirectives(readScriptFiles(tree, listScriptPaths(root)));
      const selectorEntries = readSelectorBanEntries(tree);
      neutraliseDirectives(root, tree);
      const { findings, selectorEntries: entryFindings } = tallyFindings(lintCopy(tree), selectorEntries);
      return {
        ...tallyDirectives(directives),
        commit,
        findings,
        probedRules: probeOffEntries(tree),
        reasons: rankReasons(directives),
        selectorEntries: entryFindings,
        unparsedPaths,
      };
    },
    () => {
      removeCopy(base);
    },
  );
};
