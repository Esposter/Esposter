import { checkIsUnpagedLimit } from "#src/services/sweeps/unpagedLimits/checkIsUnpagedLimit";
import { describe, expect, test } from "vitest";

describe(checkIsUnpagedLimit, () => {
  // A scan that cannot report a capped read reads exactly like a tree with none, so this is the case it exists for
  test("reports a capped read that is neither a keyset page, a single row nor the rate limiter", () => {
    expect.hasAssertions();

    expect(checkIsUnpagedLimit("      .limit(MAX_READ_LIMIT);")).toBe(true);
  });

  test.each([
    ["a keyset page", "      .limit(limit + 1);"],
    ["a single row", "      .limit(1);"],
    ["the rate limiter", "    const { success } = await env.RATE_LIMITER.limit({"],
  ])("drops %s", (_name, line) => {
    expect.hasAssertions();

    expect(checkIsUnpagedLimit(line)).toBe(false);
  });
});
