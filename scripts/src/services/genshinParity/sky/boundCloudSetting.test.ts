import { boundCloudSetting } from "#src/services/genshinParity/sky/boundCloudSetting";
import { describe, expect, test } from "vitest";

describe(boundCloudSetting, () => {
  test.each([
    ["coverage", -1, 0],
    ["opacity", 2, 1],
    ["cover.Middle", -1, 0],
    ["lit.2", 2, 1],
    ["coverage", 0.5, 0.5],
    ["tiling", 2, 2],
  ])("%s at %s is drawn at %s", (name, value, expected) => {
    expect.hasAssertions();

    expect(boundCloudSetting(name, value)).toBe(expected);
  });
});
