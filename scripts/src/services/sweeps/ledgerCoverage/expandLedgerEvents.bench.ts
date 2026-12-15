import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { expandLedgerEvents } from "#src/services/sweeps/ledgerCoverage/expandLedgerEvents";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A question's trailers at the counts the tree holds files: each one names a folder of a hundred files, so the
// Expansion runs for every file under it, and a gap between the scales is a cost that grows faster than the files
const BENCH_FILE_COUNTS = [1000, 10_000, 100_000];
const FOLDER_SIZE = 100;
const ledger = "a";
const date = new Date(0).toISOString().slice(0, "YYYY-MM-DD".length);

describe(expandLedgerEvents, () => {
  test.for(BENCH_FILE_COUNTS)("%i files", async (fileCount, { bench }) => {
    const files = Array.from(
      { length: fileCount },
      (_file, index) => `a/${Math.floor(index / FOLDER_SIZE)}/${index}.ts`,
    );
    const folders = Array.from({ length: fileCount / FOLDER_SIZE }, (_folder, index) => `a/${index}`);
    const pathFilesMap = new Map<string, string[]>(folders.map((folder) => [folder, []]));
    for (const file of files) pathFilesMap.get(file.slice(0, file.lastIndexOf("/")))?.push(file);
    const expansion: LedgerEventExpansion = { pathFilesMap, questionFiles: { [ledger]: files } };
    const sweptFiles = new Set(files);
    const events: LedgerEvent[] = folders.map((unit) => ({
      date,
      ledger,
      model: "",
      namesPaths: true,
      type: LedgerEventType.Ledger,
      unit,
    }));
    await bench("folder trailers", () => {
      expandLedgerEvents(events, expansion, () => sweptFiles);
    }).run(BENCHMARK_RUN_OPTIONS);
  });
});
