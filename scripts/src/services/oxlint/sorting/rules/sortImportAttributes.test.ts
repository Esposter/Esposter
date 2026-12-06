import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe } from "vitest";

describe("sortImportAttributes", () => {
  setupPluginSuite({
    fixtures: [
      {
        fixed: `import data from "${TEST_FILENAME}" with { a: "a", type: "a" };\nexport const u = data;`,
        name: "unsortedAttributes",
        source: `import data from "${TEST_FILENAME}" with { type: "a", a: "a" };\nexport const u = data;`,
        violations: 1,
      },
      {
        name: "sortedAttributes",
        source: `import data from "${TEST_FILENAME}" with { a: "a", type: "a" };\nexport const u = data;`,
        violations: 0,
      },
      {
        fixed: `import data from "${TEST_FILENAME}" with { "a": "2", "b": "1" };\nexport const u = data;`,
        name: "stringKeys",
        source: `import data from "${TEST_FILENAME}" with { "b": "1", "a": "2" };\nexport const u = data;`,
        violations: 1,
      },
      { name: "noAttributes", source: `import data from "${TEST_FILENAME}";\nexport const u = data;`, violations: 0 },
    ],
    plugin: "sorting",
    rules: ["sorting/sort-import-attributes"],
  });
});
