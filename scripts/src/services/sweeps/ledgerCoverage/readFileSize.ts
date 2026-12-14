import type { UnitSize } from "#src/models/sweeps/ledgerCoverage/UnitSize";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { splitNonBlankLines } from "#src/services/shared/splitNonBlankLines";
import { BINARY_BYTE } from "#src/services/sweeps/constants";
import { checkHoldsBinaryByte } from "#src/services/sweeps/ledgerCoverage/checkHoldsBinaryByte";
import { UNIT_CODE_FILE_REGEX } from "#src/services/sweeps/ledgerCoverage/constants";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// One tracked file's share of its unit's size, read from the working tree. A code file counts by its lines alone,
// Since the line cap already bounds how many of them a pass reads, and any other file counts as one data file. A binary
// File is no file a pass reads, and a symlink names what it points at, so `.claude` holds no file of its own. A file
// The index tracks but the working tree no longer holds, a deletion not staged yet, weighs nothing either. Only a code
// File's non-blank lines are counted, so a blank line the lint's padding rules require adds none, and any other file is
// Checked for a NUL byte and no more
export const readFileSize = (file: string): UnitSize => {
  const path = join(REPOSITORY_ROOT, file);
  if (!existsSync(path) || !statSync(path).isFile()) return { dataFiles: 0, lines: 0 };
  if (!UNIT_CODE_FILE_REGEX.test(file)) return { dataFiles: checkHoldsBinaryByte(path) ? 0 : 1, lines: 0 };

  const contents = readFileSync(path);
  if (contents.includes(BINARY_BYTE)) return { dataFiles: 0, lines: 0 };

  return { dataFiles: 0, lines: splitNonBlankLines(contents.toString("utf8")).length };
};
