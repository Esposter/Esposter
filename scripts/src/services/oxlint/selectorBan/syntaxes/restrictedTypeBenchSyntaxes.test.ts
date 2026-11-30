import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_TYPE_BENCH_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedTypeBenchSyntaxes";
import { describe } from "vitest";

describe("restrictedTypeBenchSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_TYPE_BENCH_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "models/bareCase.typebench.ts",
        name: "bareCase",
        source: "export type BareCase = Readonly<Record<string, string>>;",
        violations: 1,
      },
      {
        filePath: "models/leafCase.typebench.ts",
        name: "leafCase",
        source: 'export type LeafCase = Readonly<Record<string, string>>["key"];',
        violations: 0,
      },
      {
        filePath: "models/bareSource.ts",
        name: "bareSource",
        source: "export type BareSource = Readonly<Record<string, string>>;",
        violations: 0,
      },
    ],
  });
});
