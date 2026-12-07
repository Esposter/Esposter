import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_WRAPPER_INSTANCE_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedWrapperInstanceSyntaxes";
import { describe, expect, test } from "vitest";

describe("restrictedWrapperInstanceSyntaxes", () => {
  const { getViolationCount } = setupSelectorBanSuite({
    entries: RESTRICTED_WRAPPER_INSTANCE_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "emit.test.ts",
        name: "a component test reading a wrapper instance",
        source: "wrapper.findComponent(a).vm.$emit(b);",
        violations: 1,
      },
      {
        filePath: "dom.test.ts",
        name: "a component test driving the DOM",
        source: "wrapper.get(a).trigger(b);",
        violations: 0,
      },
    ],
  });

  test("a component test reading a wrapper instance fails lint", () => {
    expect.hasAssertions();

    expect(getViolationCount("a component test reading a wrapper instance")).toBe(1);
  });

  test("a component test driving the DOM passes lint", () => {
    expect.hasAssertions();

    expect(getViolationCount("a component test driving the DOM")).toBe(0);
  });
});
