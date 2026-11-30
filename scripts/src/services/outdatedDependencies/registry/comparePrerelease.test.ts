import { comparePrerelease } from "#src/services/outdatedDependencies/registry/comparePrerelease";
import { describe, expect, test } from "vitest";

describe(comparePrerelease, () => {
  test.each([
    ["treats two missing prereleases as equal", "", "", 0],
    ["ranks a missing left prerelease (stable) above a present one", "", "0", 1],
    ["ranks a missing right prerelease (stable) above a present one", "0", "", -1],
    ["compares present prereleases numerically", "9", "10", -1],
  ])("%s", (_title, left, right, expected) => {
    expect.hasAssertions();

    expect(comparePrerelease(left, right)).toBe(expected);
  });
});
