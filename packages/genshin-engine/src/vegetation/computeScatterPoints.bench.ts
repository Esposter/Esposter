import { computeScatterPoints } from "#src/vegetation/computeScatterPoints";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A tile's scatter at two densities: the candidates thrown are what its cost follows
const BENCH_CANDIDATE_COUNTS = [500, 5000];
const checkIsAccepted = () => true;

describe(computeScatterPoints, () => {
  test.for(BENCH_CANDIDATE_COUNTS)("%i candidates", async (candidateCount, { bench }) => {
    await bench.compare(
      bench("every candidate accepted", () => {
        computeScatterPoints({ candidateCount, checkIsAccepted, seed: 1, size: 64, spacing: 2 });
      }),
      bench("every candidate refused by the ground", () => {
        computeScatterPoints({ candidateCount, checkIsAccepted: () => false, seed: 1, size: 64, spacing: 2 });
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: 500 },
    );
  });
});
