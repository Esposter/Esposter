import type { LedgerFile } from "#src/models/sweeps/ledgerCoverage/LedgerFile";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { LEDGER_DIRECTORY } from "#src/services/sweeps/constants";
import { readFileQuestionIndex } from "#src/services/sweeps/ledgerCoverage/readFileQuestionIndex";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Every ledger file in the working tree that is a ledger of its own, named by its path under the ledger directory. A
// File inside a question's folder holds only that question's notes, so it is not read here
export const readLedgerFiles = (): LedgerFile[] => {
  const questions = new Set(readFileQuestionIndex().map(({ ledger }) => ledger));
  return readSweepFilePaths(`${LEDGER_DIRECTORY}/*.md`)
    .filter((ledgerPath) => !ledgerPath.endsWith("README.md"))
    .map((ledgerPath) => ({ ledger: ledgerPath.slice(LEDGER_DIRECTORY.length + 1, -".md".length), ledgerPath }))
    .filter(({ ledger }) => !ledger.includes("/") || !questions.has(ledger.slice(0, ledger.indexOf("/"))))
    .map(({ ledger, ledgerPath }) => ({
      ledger,
      ledgerPath,
      text: readFileSync(resolve(REPOSITORY_ROOT, ledgerPath), "utf8"),
    }));
};
