import { getStartingStep } from "#src/sampler/getStartingStep";
import { describe, expect, test } from "vitest";

describe(getStartingStep, () => {
  const STEPS = 8;

  test("a full strength starts from the first step, so the picture is drawn over from pure noise", () => {
    expect.hasAssertions();

    expect(getStartingStep(STEPS, 1)).toBe(0);
  });

  // The schedule's noise levels for eight steps are one, 0.99375 ... 0.725, 0.421875 and zero. A strength of 0.8 is
  // Noised to the first level at or under it, which is 0.725, the sixth step's
  test("a strength starts at the first step whose noise level is at or under it", () => {
    expect.hasAssertions();

    expect(getStartingStep(STEPS, 0.8)).toBe(6);
  });

  test("a strength under the last step's noise level still runs one step", () => {
    expect.hasAssertions();

    expect(getStartingStep(STEPS, 0.01)).toBe(STEPS - 1);
  });
});
