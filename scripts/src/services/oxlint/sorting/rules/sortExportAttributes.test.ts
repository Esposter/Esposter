import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe } from "vitest";

describe("sortExportAttributes", () => {
  setupPluginSuite({
    fixtures: [
      {
        fixed: `export { default } from "${TEST_FILENAME}" with { a: "a", type: "a" };`,
        name: "unsortedAttributes",
        source: `export { default } from "${TEST_FILENAME}" with { type: "a", a: "a" };`,
        violations: 1,
      },
      {
        name: "sortedAttributes",
        source: `export { default } from "${TEST_FILENAME}" with { a: "a", type: "a" };`,
        violations: 0,
      },
      {
        name: "wildcardExportNotSorted",
        source: `export * from "${TEST_FILENAME}" with { type: "a", a: "a" };`,
        violations: 0,
      },
    ],
    plugin: "sorting",
    rules: ["sorting/sort-export-attributes"],
  });
});
