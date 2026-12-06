import type { LoraChange } from "#src/models/LoraChange";

import { LORA_SLOT_RANK } from "#src/constants";
import { combineLoras } from "#src/lora/combineLoras";
import { createSeededNoise } from "#src/sampler/createSeededNoise";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// One slot of Z-Image Turbo's attention with two files on it, at the ranks style files commonly have: one pair's ranks
// Sum to within the slot's, the other's to over it
const DIMENSION = 3840;
const createChange = (seed: number, rank: number): LoraChange => ({
  down: createSeededNoise(seed, rank * DIMENSION),
  inputDimension: DIMENSION,
  outputDimension: DIMENSION,
  rank,
  scale: 0.5,
  up: createSeededNoise(seed + 1, DIMENSION * rank),
});
const WITHIN_CHANGES = [createChange(0, 16), createChange(2, 16)];
const OVER_CHANGES = [createChange(0, 32), createChange(2, 32)];

describe(combineLoras, () => {
  test("two files on one slot", async ({ bench }) => {
    await bench.compare(
      bench("rank 16 each", () => {
        combineLoras(WITHIN_CHANGES, LORA_SLOT_RANK);
      }),
      bench("rank 32 each", () => {
        combineLoras(OVER_CHANGES, LORA_SLOT_RANK);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: 10, warmupIterations: 2 },
    );
  });
});
