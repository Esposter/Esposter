import type { FolderLayeringFinding } from "#src/models/sweeps/folderLayering/FolderLayeringFinding";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { DIST_PATH_FRAGMENT } from "#src/services/sweeps/constants";
import {
  GENERATED_PATH_FRAGMENT,
  SOURCE_FILE_REGEX,
  SUITE_OR_DECLARATION_REGEX,
} from "#src/services/sweeps/folderLayering/constants";
import { getFolderLayeringFindings } from "#src/services/sweeps/folderLayering/getFolderLayeringFindings";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Every source file of apps, packages and scripts, read as its layer.
// Suites, declarations and generated output are left out: a suite is the testing ledger's, a declaration mirrors a
// Library, and generated output is machine state.
export const readFolderLayeringFindings = (): FolderLayeringFinding[] =>
  getFolderLayeringFindings(
    readSweepFilePaths("apps", "packages", "scripts")
      .filter(
        (path) =>
          SOURCE_FILE_REGEX.test(path) &&
          !SUITE_OR_DECLARATION_REGEX.test(path) &&
          !path.includes(DIST_PATH_FRAGMENT) &&
          !path.includes(GENERATED_PATH_FRAGMENT),
      )
      .map((path) => ({ path, text: readFileSync(resolve(REPOSITORY_ROOT, path), "utf8") })),
  );
