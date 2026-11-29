import { FLOW_MATCHING_SHIFT } from "#src/constants";
import { getFlowMatchingSigmas } from "#src/sampler/getFlowMatchingSigmas";
import { describe, expect, test } from "vitest";

describe(getFlowMatchingSigmas, () => {
  const STEPS = 8;

  test("shifts an eight-step schedule the way the reference scheduler does", () => {
    expect.hasAssertions();

    expect(getFlowMatchingSigmas(STEPS, FLOW_MATCHING_SHIFT).map((sigma) => Number(sigma.toFixed(6)))).toStrictEqual([
      1, 0.954545, 0.9, 0.833333, 0.75, 0.642857, 0.5, 0.3, 0,
    ]);
  });
});
