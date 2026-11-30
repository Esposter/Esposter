import { TSRS_VERSION, TYPE_BENCH_GLOB } from "#src/services/benchTypes/constants";
import { getTypeBenchResultPath } from "#src/services/benchTypes/getTypeBenchResultPath";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

// A count is the compiler's, so a result written by an older `tsrs` than the one installed is stale whatever its
// Rows say
describe("type bench results", () => {
  test.each(readSweepFilePaths(TYPE_BENCH_GLOB))("%s names the installed compiler", (sourcePath) => {
    expect.hasAssertions();

    const result = readFileSync(resolve(REPOSITORY_ROOT, getTypeBenchResultPath(sourcePath)), "utf8");

    expect(result).toContain(`Compiler: \`tsrs@${TSRS_VERSION}\``);
  });
});
