import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_NUMBER_LIST_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedNumberListSyntaxes";
import { describe } from "vitest";

describe("restrictedNumberListSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_NUMBER_LIST_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "scripts/src/size.ts",
        name: "splitMap",
        source: `const SEPARATOR = "x";\nexport const a = (value: string) => value.split(SEPARATOR).map(Number);`,
        violations: 1,
      },
      {
        filePath: "scripts/src/parse.ts",
        name: "parseNumbers",
        source: `import { parseNumbers } from "#src/services/shared/parseNumbers";\nexport const a = (value: string) => parseNumbers(value, "value");`,
        violations: 0,
      },
      {
        filePath: "scripts/src/list.ts",
        name: "mapWithoutSplit",
        source: `export const a = ["1"].map(Number);`,
        violations: 0,
      },
      {
        filePath: "scripts/src/size.test.ts",
        name: "splitMapInTest",
        source: `export const a = "1,2".split(",").map(Number);`,
        violations: 0,
      },
      {
        filePath: "src/size.ts",
        name: "splitMapOutsideScripts",
        source: `export const a = "1,2".split(",").map(Number);`,
        violations: 0,
      },
    ],
  });
});
