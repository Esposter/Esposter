import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { GENSHIN_PARITY_LEDGER } from "#src/services/sweeps/genshinRecordingWait/constants";
import { getRecordingWaits } from "#src/services/sweeps/genshinRecordingWait/getRecordingWaits";
import { readLedgerIndex } from "#src/services/sweeps/ledgerCoverage/readLedgerIndex";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// One `path:line: phrase` per wait or owed name in a source file of the genshin-parity row's Scope, where a provisional
// Value and the clip it waits on are commented. Markdown is not read. A changelog keeps the names it shipped under.
export const readRecordingWaitFindings = (): string[] => {
  const row = readLedgerIndex().find(({ ledger }) => ledger === GENSHIN_PARITY_LEDGER);
  if (!row) throw new InvalidOperationError(Operation.Read, GENSHIN_PARITY_LEDGER, "has no row in the ledgers index");
  return readSweepFilePaths(...row.pathspecs)
    .filter((path) => /\.(?:css|ts|vue)$/u.test(path))
    .flatMap((path) =>
      getRecordingWaits(readFileSync(join(REPOSITORY_ROOT, path), "utf8")).map((finding) => `${path}:${finding}`),
    );
};
