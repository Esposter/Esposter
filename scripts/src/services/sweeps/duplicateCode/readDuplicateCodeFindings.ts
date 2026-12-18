import type { DuplicateCodeClone } from "#src/models/sweeps/duplicateCode/DuplicateCodeClone";
import type { DuplicateCodeFinding } from "#src/models/sweeps/duplicateCode/DuplicateCodeFinding";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import {
  DUPLICATE_CODE_FORMATS,
  DUPLICATE_CODE_IGNORED_GLOBS,
  DUPLICATE_CODE_SCOPES,
  MIN_DUPLICATE_LINES,
  MIN_DUPLICATE_TOKENS,
} from "#src/services/sweeps/duplicateCode/constants";
import { getDuplicateCodeFindings } from "#src/services/sweeps/duplicateCode/getDuplicateCodeFindings";
import { getPluginRoot } from "#src/services/sweeps/duplicateCode/getPluginRoot";
import { toDuplicateCodeFragment } from "#src/services/sweeps/duplicateCode/toDuplicateCodeFragment";
import { getResult, InvalidOperationError, Operation } from "@esposter/shared";
import { getJscpdReport } from "jscpd";
import { readFileSync } from "node:fs";
import { resolve, sep } from "node:path";

// The gate reads with the ignore list its constants hold, and the duplicate-test-code ledger reads the test files too.
export const readDuplicateCodeFindings = (
  ignoredGlobs: string[] = DUPLICATE_CODE_IGNORED_GLOBS,
): DuplicateCodeFinding[] => {
  const scopes = DUPLICATE_CODE_SCOPES.map((scope) => resolve(REPOSITORY_ROOT, scope).split(sep).join("/"));
  const report = getResult(() =>
    getJscpdReport(
      [
        ...scopes,
        "--absolute",
        "--format",
        DUPLICATE_CODE_FORMATS.join(","),
        "--ignore",
        ignoredGlobs.join(","),
        "--min-lines",
        String(MIN_DUPLICATE_LINES),
        "--min-tokens",
        String(MIN_DUPLICATE_TOKENS),
        "--no-gitignore",
        "--no-tips",
        "--silent",
      ],
      { windowsHide: true },
    ),
  ).match(
    (result) => result,
    (error) => {
      throw new InvalidOperationError(Operation.Read, "jscpd", error.message);
    },
  );
  const clones: DuplicateCodeClone[] = report.duplicates.map(({ firstFile, secondFile }) => ({
    duplicationA: toDuplicateCodeFragment(firstFile),
    duplicationB: toDuplicateCodeFragment(secondFile),
  }));
  // The launcher counts partial lines at each edge. Apply the same minimum to the full lines the finder reports.
  return getDuplicateCodeFindings(clones, (sourceId) => readFileSync(sourceId, "utf8"), getPluginRoot).filter(
    ({ lines }) => lines >= MIN_DUPLICATE_LINES,
  );
};
