import { getLatestCompatibleTag } from "#src/services/outdatedDependencies/tag/getLatestCompatibleTag";
import { describe, expect, test } from "vitest";

describe(getLatestCompatibleTag, () => {
  test.each([
    [
      "takes the newest release of the same prefix, suffix and length",
      "v0.0.0-a",
      ["v0.0.1-a", "v0.1.0-a", "v0.0.10-a"],
      "v0.1.0-a",
    ],
    ["compares release parts as numbers", "0.0.9", ["0.0.10"], "0.0.10"],
    ["ignores a tag of another shape", "0.0.0-a", ["1.0.0", "1.0.0-b", "v1.0.0-a", "1.0-a", "a"], "0.0.0-a"],
    ["keeps the current tag when nothing newer shares its shape", "0.0.1", ["0.0.0"], "0.0.1"],
  ])("%s", (_title, current, tags, expected) => {
    expect.hasAssertions();

    expect(getLatestCompatibleTag(current, tags)).toBe(expected);
  });
});
