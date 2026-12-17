import { lintDirectory } from "#src/services/oxlint/shared/lintDirectory.test";
import { OXLINT_BINARY_PATH, OXLINT_CONFIG_FILENAME, REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getStandaloneOxcEnvironment } from "#src/services/shared/getStandaloneOxcEnvironment";
import { InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { spawnSync } from "@esposter/shared-node/child-process";
import { realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

interface PrintedConfig {
  overrides?: { rules?: PrintedRules }[];
  rules: PrintedRules;
}

interface PrintedGlobal {
  name: string;
}

interface PrintedImportPath {
  importNames?: string[];
  name: string;
}

interface PrintedImportPattern {
  group?: string[];
}

interface PrintedProperty {
  object?: string;
  property: string;
}

interface PrintedRules {
  "no-restricted-globals"?: [string, ...PrintedGlobal[]];
  "no-restricted-imports"?: [string, { paths?: PrintedImportPath[]; patterns?: PrintedImportPattern[] }];
  "no-restricted-properties"?: [string, ...PrintedProperty[]];
}

interface Probe {
  rule: string;
  source: string;
}

// The entries are read as the root configuration states them, scopes included, so the suite holds the wiring and not a
// Copy of the lists. A glob's own specifier: each `**` spans a path and each `*` a segment; a negated glob lifts a path
// And is not planted
const getUnique = <T>(items: T[]) => [...new Map(items.map((item) => [JSON.stringify(item), item])).values()];
// A rule's printed entry is its severity and then its options
const getOptions = <T>(entry?: [string, ...T[]]): T[] => {
  if (!entry) return [];
  const [, ...options] = entry;
  return options;
};
const getSpecifier = (glob: string) => glob.replaceAll("**", "a/b").replaceAll("*", "a");
const { status, stderr, stdout } = spawnSync(
  process.execPath,
  [OXLINT_BINARY_PATH, "--config", join(REPOSITORY_ROOT, "oxlint.config.ts"), "--print-config"],
  { cwd: REPOSITORY_ROOT, encoding: "utf8", env: getStandaloneOxcEnvironment() },
);
if (!stdout)
  throw new InvalidOperationError(Operation.Read, "oxlint.config.ts", `no config (status ${status}): ${stderr}`);
const { overrides = [], rules } = jsonDateParse<PrintedConfig>(stdout);

describe("nativeRestrictions", () => {
  const ruleSets = [rules, ...overrides.flatMap((override) => (override.rules ? [override.rules] : []))];
  const properties = getUnique(ruleSets.flatMap((ruleSet) => getOptions(ruleSet["no-restricted-properties"])));
  const globals = getUnique(ruleSets.flatMap((ruleSet) => getOptions(ruleSet["no-restricted-globals"])));
  const importOptions = ruleSets.flatMap((ruleSet) => getOptions(ruleSet["no-restricted-imports"]));
  const paths = getUnique(importOptions.flatMap((option) => option.paths ?? []));
  const patterns = getUnique(importOptions.flatMap((option) => option.patterns ?? []));
  // One planted violation per native entry, so a dead entry — a typo, a name the backend does not read — fails by name
  const PROBES = new Map<string, Probe>([
    ...properties.map(({ object = "target", property }): [string, Probe] => [
      `${object}.${property}`,
      { rule: "no-restricted-properties", source: `export const probe = ${object}.${property};` },
    ]),
    ...globals.map(({ name }): [string, Probe] => [
      name,
      { rule: "no-restricted-globals", source: `export const probe = ${name};` },
    ]),
    ...paths.flatMap(({ importNames, name }): [string, Probe][] =>
      importNames
        ? importNames.map((importName) => [
            `${importName} from ${name}`,
            {
              rule: "no-restricted-imports",
              source: `import { ${importName} } from "${name}";\nexport { ${importName} };`,
            },
          ])
        : [[name, { rule: "no-restricted-imports", source: `import * as probe from "${name}";\nexport { probe };` }]],
    ),
    ...patterns
      .flatMap(({ group = [] }) => group.filter((glob) => !glob.startsWith("!")))
      .map((glob) => getSpecifier(glob))
      .map((specifier): [string, Probe] => [
        specifier,
        { rule: "no-restricted-imports", source: `import * as probe from "${specifier}";\nexport { probe };` },
      ]),
  ]);
  const reportedRulesMap = new Map<string, Set<string>>();
  let root = "";

  beforeAll(() => {
    root = realpathSync(createTempDirectorySync("native-restrictions-"));
    writeFileSync(
      join(root, OXLINT_CONFIG_FILENAME),
      JSON.stringify({
        categories: {},
        plugins: [],
        rules: {
          "no-restricted-globals": ["error", ...globals],
          "no-restricted-imports": ["error", { paths, patterns }],
          "no-restricted-properties": ["error", ...properties],
        },
      }),
    );
    for (const [index, { source }] of [...PROBES.values()].entries())
      writeFileSync(join(root, `probe${index}.ts`), `${source}\n`);
    const lint = lintDirectory(root, ["--format=json"]);
    if (!lint.stdout)
      throw new InvalidOperationError(Operation.Read, root, `oxlint produced no output (status ${lint.status})`);
    for (const { code, filename } of jsonDateParse<{ diagnostics: { code: string; filename: string }[] }>(lint.stdout)
      .diagnostics)
      reportedRulesMap.set(filename, (reportedRulesMap.get(filename) ?? new Set()).add(code));
  });

  afterAll(() => {
    rmSync(root, { force: true, recursive: true });
  });

  test.each(Array.from(PROBES, ([name, { rule }], index) => ({ index, name, rule })))(
    "$name is reported by $rule",
    ({ index, rule }) => {
      expect.hasAssertions();

      expect(reportedRulesMap.get(`probe${index}.ts`)).toContain(`eslint(${rule})`);
    },
  );
});
