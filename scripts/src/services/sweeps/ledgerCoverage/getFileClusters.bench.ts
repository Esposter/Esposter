import { getFileClusters } from "#src/services/sweeps/ledgerCoverage/getFileClusters";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// The tracked files at the counts the tree holds them, sized by a constant so only the cut itself is timed
const BENCH_FILE_COUNTS = [1000, 10_000, 100_000];

describe(getFileClusters, () => {
  test.for(BENCH_FILE_COUNTS)("%i files", async (fileCount, { bench }) => {
    const files = Array.from({ length: fileCount }, (_file, index) => `a/${index % 100}/${index}.ts`);
    await bench("cut into clusters", () => {
      getFileClusters(files, () => 1);
    }).run(BENCHMARK_RUN_OPTIONS);
  });
});
