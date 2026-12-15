import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupFixtureRepository } from "#src/services/shared/setupFixtureRepository.test";
import { formatProbeSection } from "#src/services/sweeps/directives/formatProbeSection";
import { mirrorNodeModules } from "#src/services/sweeps/directives/mirrorNodeModules";
import { readDirectiveCensus } from "#src/services/sweeps/directives/readDirectiveCensus";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readDirectiveCensus, () => {
  const fixture = setupFixtureRepository();
  const SOURCE_PATH = `src/${TEST_FILENAME}.ts`;
  const ENABLED_CONFIG = 'export default { rules: { "no-debugger": "error" } };\n';
  const DISABLED_CONFIG = 'export default { rules: { "no-debugger": "off" } };\n';
  const SUPPRESSED_SOURCE = "// oxlint-disable-next-line no-debugger -- reason\ndebugger;\n";
  let copyParent: string;

  // The census lints the committed tree with the dependencies the checkout installed, so the fixture takes them too
  const commitFixture = (oxlintConfig: string, source: string): void => {
    fixture.commitFile(".gitignore", "node_modules\n");
    fixture.commitFile("package.json", JSON.stringify({ name: TEST_FILENAME, private: true }));
    fixture.commitFile("oxlint.config.ts", oxlintConfig);
    fixture.commitFile(SOURCE_PATH, source);
    mirrorNodeModules(REPOSITORY_ROOT, fixture.getCwd());
  };

  beforeEach(() => {
    copyParent = realpathSync(createTempDirectorySync("directive-census-test-"));
  });

  afterEach(() => {
    rmSync(copyParent, { force: true, recursive: true });
  });

  test("a suppressed finding is attributed to its rule", () => {
    expect.hasAssertions();

    commitFixture(ENABLED_CONFIG, SUPPRESSED_SOURCE);

    expect(readDirectiveCensus(fixture.getCwd(), copyParent).findings).toStrictEqual([
      { code: "eslint(no-debugger)", generated: 0, handWritten: 1 },
    ]);
  });

  test("the working tree is never edited", () => {
    expect.hasAssertions();

    commitFixture(ENABLED_CONFIG, SUPPRESSED_SOURCE);
    const uncommittedSource = "debugger;\n";
    writeFileSync(join(fixture.getCwd(), SOURCE_PATH), uncommittedSource);

    readDirectiveCensus(fixture.getCwd(), copyParent);

    expect(readFileSync(join(fixture.getCwd(), SOURCE_PATH), "utf8")).toBe(uncommittedSource);
    expect(readdirSync(copyParent)).toStrictEqual([]);
  });

  test("a copy that cannot lint produces no counts", () => {
    expect.hasAssertions();

    commitFixture("export default { rules: \n", SUPPRESSED_SOURCE);

    expect(() => readDirectiveCensus(fixture.getCwd(), copyParent)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: directive census lint, the lint of the copy did not report its findings, so no counts are printed]`,
    );
    expect(readdirSync(copyParent)).toStrictEqual([]);
  });

  test("the report names the commit it read", () => {
    expect.hasAssertions();

    commitFixture(ENABLED_CONFIG, SUPPRESSED_SOURCE);
    const commit = fixture.readSha("HEAD");
    writeFileSync(join(fixture.getCwd(), SOURCE_PATH), "debugger;\n");

    const { commit: readCommit, findings } = readDirectiveCensus(fixture.getCwd(), copyParent);

    expect(readCommit).toBe(commit);
    expect(findings).toStrictEqual([{ code: "eslint(no-debugger)", generated: 0, handWritten: 1 }]);
  });

  test("an off rule that would report", () => {
    expect.hasAssertions();

    commitFixture(DISABLED_CONFIG, "debugger;\n");

    expect(readDirectiveCensus(fixture.getCwd(), copyParent).probedRules).toStrictEqual([
      { code: "eslint(no-debugger)", count: 1, rule: "no-debugger" },
    ]);
  });

  test("an off rule that would report nothing", () => {
    expect.hasAssertions();

    commitFixture(DISABLED_CONFIG, "export const value = 0;\n");
    const { probedRules } = readDirectiveCensus(fixture.getCwd(), copyParent);

    expect(probedRules).toStrictEqual([{ code: "eslint(no-debugger)", count: 0, rule: "no-debugger" }]);
    expect(formatProbeSection(probedRules)).toStrictEqual([
      "  0  no-debugger  deletion candidate; a planted violation must confirm it fires before the entry is deleted",
    ]);
  });
});
