import type { SelectorBan } from "#src/models/oxlint/selectorBan/SelectorBan";

import { lintDirectory } from "#src/services/oxlint/shared/lintDirectory.test";
import { writeOxlintConfig } from "#src/services/oxlint/shared/writeOxlintConfig.test";
import { APP_DIRECTORY, REPOSITORY_ROOT, VIZE_BINARY_PATH } from "#src/services/shared/constants";
import { InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { spawnSync } from "@esposter/shared-node/child-process";
import { mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

interface SelectorBanFixture {
  // The path that decides the lists reaching it, under the app. Each fixture sits in a folder of its own name below the
  // App's, so two may share a path, and a list scoped to `app/` or `composables/` still reaches it
  filePath: string;
  name: string;
  source: string;
  violations: number;
}

interface SetupSelectorBanSuiteOptions {
  // The bans under test, told apart from every other ban by their message
  entries: SelectorBan[];
  fixtures: SelectorBanFixture[];
}

interface VizeLintReport {
  file: string;
  messages: { message: string }[];
}

// A fixture is the app's own file, which a list scoped to `app/` or `composables/` reaches.
const SELECTOR_BAN_PLUGIN = join(REPOSITORY_ROOT, "scripts", "src", "oxlint", "selectorBan.ts").replaceAll("\\", "/");

// Every ban sits in a list that states the paths it runs over, so a fixture is linted through the plugin, which reads
// Every list, rather than the entry alone: that proves the selector runs and that its list's scope reaches the file
// Kind and path it names. A script is oxlint's and a template is vize's,
// Run from the repository root so it reads the root `vite.config.ts`, so a component fixture goes through both. Each
// Runs once per suite, and only the entries under test are counted, so a fixture may break any other ban freely
export const setupSelectorBanSuite = ({ entries, fixtures }: SetupSelectorBanSuiteOptions) => {
  const messages = new Set(entries.map(({ message }) => message));
  // A vize finding prefixes the entry's message with its rule, so an entry matches by its end
  const checkIsEntryMessage = (message: string) => [...messages].some((entry) => message.endsWith(entry));
  const fixtureViolationsMap = new Map<string, number>();
  let root = "";

  beforeAll(() => {
    root = realpathSync(createTempDirectorySync("selector-ban-"));
    writeOxlintConfig(root, [SELECTOR_BAN_PLUGIN], ["selector-ban/no-restricted-syntax"]);
    const fixtureNamesMap = new Map(
      fixtures.map(({ filePath, name, source }) => {
        const fixturePath = join(root, APP_DIRECTORY, name, filePath);
        mkdirSync(dirname(fixturePath), { recursive: true });
        writeFileSync(fixturePath, `${source}\n`);
        fixtureViolationsMap.set(name, 0);
        return [relative(root, fixturePath), name];
      }),
    );
    const countFile = (filePath: string, count: number) => {
      const name = fixtureNamesMap.get(relative(root, filePath));
      if (name !== undefined) fixtureViolationsMap.set(name, (fixtureViolationsMap.get(name) ?? 0) + count);
    };

    const { status, stderr, stdout } = lintDirectory(root, ["--format=json"]);
    if (!stdout)
      throw new InvalidOperationError(Operation.Read, root, `oxlint produced no output (status ${status}): ${stderr}`);
    for (const { filename, message } of jsonDateParse<{ diagnostics: { filename: string; message: string }[] }>(stdout)
      .diagnostics)
      if (checkIsEntryMessage(message)) countFile(join(root, filename), 1);

    const componentPaths = fixtures.flatMap(({ filePath, name }) =>
      filePath.endsWith(".vue") ? [join(root, APP_DIRECTORY, name, filePath)] : [],
    );
    if (componentPaths.length === 0) return;
    const { stdout: vizeStdout } = spawnSync(
      process.execPath,
      [VIZE_BINARY_PATH, "lint", "--format", "json", ...componentPaths],
      { cwd: REPOSITORY_ROOT, encoding: "utf8" },
    );
    for (const { file, messages: reportedMessages } of jsonDateParse<VizeLintReport[]>(vizeStdout))
      countFile(file, reportedMessages.filter(({ message }) => checkIsEntryMessage(message)).length);
  });

  afterAll(() => {
    rmSync(root, { force: true, recursive: true });
  });

  test.each(fixtures)("reports $violations violation(s) for $name", ({ name, violations }) => {
    expect.hasAssertions();

    expect(fixtureViolationsMap.get(name)).toBe(violations);
  });

  // A suite whose change names its scenarios holds each by a test of that title, reading a fixture's count here
  return { getViolationCount: (name: string) => fixtureViolationsMap.get(name) };
};

describe.todo("setupSelectorBanSuite");
