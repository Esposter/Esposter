import type { DuplicateCodeClone } from "#src/models/sweeps/duplicateCode/DuplicateCodeClone";
import type { DuplicateCodeFinding } from "#src/models/sweeps/duplicateCode/DuplicateCodeFinding";
import type { JscpdReport } from "#src/models/sweeps/duplicateCode/JscpdReport";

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
import { InvalidOperationError, jsonDateParse, Operation, withFinalizer } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { spawnSync } from "@esposter/shared-node/child-process";
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";

// The `jscpd` package is the Rust engine's launcher, with no JavaScript API, so the scan runs as its command line and
// Reads the JSON report it writes. The launcher picks the platform binary, and `--absolute` keeps every fragment's name
// The absolute path the finder relates to the repository root.
const JSCPD_LAUNCHER = createRequire(import.meta.url).resolve("jscpd/run-jscpd.js");
// The JSON report goes into a temporary directory that is removed once it is read, so the scan leaves nothing behind.
// The gate reads with the ignore list its constants hold, and the duplicate-test-code ledger reads the test files too.
export const readDuplicateCodeFindings = (
  ignoredGlobs: string[] = DUPLICATE_CODE_IGNORED_GLOBS,
): DuplicateCodeFinding[] => {
  const outputDirectory = createTempDirectorySync("duplicate-code-");
  const scopes = DUPLICATE_CODE_SCOPES.map((scope) => resolve(REPOSITORY_ROOT, scope).split(sep).join("/"));
  const result = spawnSync(
    process.execPath,
    [
      JSCPD_LAUNCHER,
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
      "--output",
      outputDirectory,
      "--reporters",
      "json",
      "--silent",
      // The launcher exits non-zero over its own threshold, counting the raw clones. The finder reads every clone
      // The finder filters them itself, so the clone to fail on is one the filter keeps, not the launcher's exit
      "--threshold",
      "100",
    ],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    rmSync(outputDirectory, { force: true, recursive: true });
    // A launcher that never ran or was killed has no output, so its spawn error or signal is the only detail it leaves
    throw new InvalidOperationError(
      Operation.Read,
      "jscpd",
      result.stderr || result.stdout || result.error?.message || result.signal || "",
    );
  }

  const report = withFinalizer(
    () => jsonDateParse<JscpdReport>(readFileSync(join(outputDirectory, "jscpd-report.json"), "utf8")),
    () => {
      rmSync(outputDirectory, { force: true, recursive: true });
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
