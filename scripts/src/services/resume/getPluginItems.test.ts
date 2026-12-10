import { getPluginItems } from "#src/services/resume/getPluginItems";
import { describe, expect, test } from "vitest";

describe(getPluginItems, () => {
  test("lists the plugins whose key is not installed", () => {
    expect.hasAssertions();

    expect(getPluginItems("c", ["a", "b"], ["a@c", "b@d"])).toStrictEqual([
      { action: "claude plugin install b@c --scope user", text: "b@c missing" },
    ]);
  });
});
