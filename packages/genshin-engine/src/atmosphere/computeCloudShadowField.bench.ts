import { computeCloudShadowField } from "#src/atmosphere/computeCloudShadowField";
import { CLOUD_SHADOW_RESOLUTION } from "#src/atmosphere/constants";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A field's cost follows its texels, and the sort that ranks them, so the side shipped is held against a quarter of it
const SMALL_RESOLUTION = CLOUD_SHADOW_RESOLUTION / 4;
const BENCH_SEED = 7;

describe(computeCloudShadowField, () => {
  test("a field of each side", async ({ bench }) => {
    await bench.compare(
      bench(`${SMALL_RESOLUTION} texels a side`, () => {
        computeCloudShadowField(SMALL_RESOLUTION, BENCH_SEED);
      }),
      bench(`${CLOUD_SHADOW_RESOLUTION} texels a side`, () => {
        computeCloudShadowField(CLOUD_SHADOW_RESOLUTION, BENCH_SEED);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
