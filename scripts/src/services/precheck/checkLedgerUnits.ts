import type { GeneratedFileCheck } from "#src/models/precheck/GeneratedFileCheck";

import { checkLedgerRows } from "#src/services/precheck/checkLedgerRows";
import { getDuplicateNoteFindings } from "#src/services/precheck/getDuplicateNoteFindings";
import { getLedgerPath } from "#src/services/precheck/getLedgerPath";
import { getStalePathRowFindings } from "#src/services/precheck/getStalePathRowFindings";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { formatText } from "#src/services/shared/formatText";
import { LEDGER_DIRECTORY } from "#src/services/sweeps/constants";
import { getPathFilesMap } from "#src/services/sweeps/ledgerCoverage/getPathFilesMap";
import { LedgerUnitsMap } from "#src/services/sweeps/ledgerCoverage/LedgerUnitsMap";
import { readFileQuestionIndex } from "#src/services/sweeps/ledgerCoverage/readFileQuestionIndex";
import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Every notes table against the tree in this checkout, read as the working tree holds them: a derived ledger's against
// Its listing, and a question's own file and each file in its folder against the tracked paths, so a note names files
// That exist and no two rows carry one note. With `fix`, a derived ledger's row whose unit was reworded is rewritten
// To name the unit it became
export const checkLedgerUnits = (fix: boolean): GeneratedFileCheck => {
  const trackedFiles = readTrackedFiles();
  const heldPaths = new Set(getPathFilesMap(trackedFiles).keys());
  const questions = new Set(readFileQuestionIndex().map(({ ledger }) => ledger));
  const rowsCheck = checkLedgerRows(
    (ledger) => {
      const path = join(REPOSITORY_ROOT, getLedgerPath(ledger));
      return existsSync(path) ? readFileSync(path, "utf8") : "";
    },
    LedgerUnitsMap,
    fix
      ? (ledger, text) => {
          const relativePath = getLedgerPath(ledger);
          writeFileSync(join(REPOSITORY_ROOT, relativePath), formatText(relativePath, text));
        }
      : undefined,
  );
  const notesFindings = trackedFiles
    .filter((file) => file.startsWith(`${LEDGER_DIRECTORY}/`) && file.endsWith(".md") && !file.endsWith("README.md"))
    .filter((file) => {
      const ledger = file.slice(LEDGER_DIRECTORY.length + 1, -".md".length);
      return questions.has(ledger.split("/")[0] ?? "");
    })
    .flatMap((file) => {
      const text = readFileSync(join(REPOSITORY_ROOT, file), "utf8");
      return [...getStalePathRowFindings(file, text, heldPaths), ...getDuplicateNoteFindings(file, text)];
    });
  return { findings: [...rowsCheck.findings, ...notesFindings], regenerated: rowsCheck.regenerated };
};
