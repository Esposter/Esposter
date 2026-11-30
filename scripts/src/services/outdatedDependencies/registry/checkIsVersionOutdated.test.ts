import { checkIsVersionOutdated } from "#src/services/outdatedDependencies/registry/checkIsVersionOutdated";
import { describe, expect, test } from "vitest";

describe(checkIsVersionOutdated, () => {
  const current = "0.0.0";

  test.each([
    ["is outdated when the latest base is higher", current, "0.0.1", true],
    ["is not outdated when the latest base is lower", "0.0.1", current, false],
    ["is outdated when the same base has a higher prerelease build", "0.0.0-dev.0", "0.0.0-dev.1", true],
    ["is not outdated when the same base has a lower prerelease build", "0.0.0-dev.1", "0.0.0-dev.0", false],
    ["is outdated when a prerelease graduates to the stable release", "0.0.0-dev.0", current, true],
    ["is not outdated when the versions are identical", current, current, false],
  ])("%s", (_title, currentVersion, latest, expected) => {
    expect.hasAssertions();

    expect(checkIsVersionOutdated(currentVersion, latest)).toBe(expected);
  });
});
