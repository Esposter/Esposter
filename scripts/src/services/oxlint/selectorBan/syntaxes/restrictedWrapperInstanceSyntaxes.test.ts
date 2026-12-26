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
        source: "wrapper.vm.$emit(b);",
        violations: 1,
      },
      {
        filePath: "child.test.ts",
        name: "a component test locating a child by component",
        source: "wrapper.findComponent(Child); wrapper.getComponent(Child); wrapper.findAllComponents(Child);",
        violations: 3,
      },
      {
        filePath: "parent.test.ts",
        name: "a parent reading a public ref",
        source: "const field = shallowRef(); mountInHost(() => h(Field, { ref: field })); field.value?.element;",
        violations: 0,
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
