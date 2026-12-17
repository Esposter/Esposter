import type { DependencyField } from "#src/models/shared/DependencyField";

import { DEPENDENCY_FIELDS } from "#src/models/shared/DependencyField";
import { OXLINT_BINARY_PATH, REPOSITORY_ROOT } from "#src/services/shared/constants";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { getStandaloneOxcEnvironment } from "#src/services/shared/getStandaloneOxcEnvironment";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { spawnSync } from "@esposter/shared-node/child-process";
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

type Manifest = Partial<Record<DependencyField, Record<string, string>>>;

describe("lintToolchain", () => {
  const CODE_PATHSPECS = ["*.cjs", "*.cts", "*.js", "*.mjs", "*.mts", "*.ts", "*.tsx", "*.vue"];
  const ESLINT_DIRECTIVE_REGEX = /(?:\/\/|\/\*|<!--)\s*eslint-(?:disable|enable)/u;
  const CLASSIC_COMPILER = "typescript";
  const FUNCTION_STYLE_CODE = "eslint(func-style)";
  const HOOKS_MODULE_PATH = join(REPOSITORY_ROOT, "packages", "genshin-mods", "src", "services", "readHome.ts");
  let outsideDirectory = "";
  let functionStyleDiagnostics: { filename: string; message: string }[] | undefined;

  // One pass of the repository's own config over both files the function-style tests read, since each pass starts
  // Oxlint and loads the whole config. A file's messages are the function-style ones it makes there
  const readFunctionStyleMessages = (path: string): string[] => {
    functionStyleDiagnostics ??= (() => {
      const { stdout } = spawnSync(
        process.execPath,
        [
          OXLINT_BINARY_PATH,
          "--config",
          join(REPOSITORY_ROOT, "oxlint.config.ts"),
          "--disable-nested-config",
          "--format=json",
          HOOKS_MODULE_PATH,
          join(outsideDirectory, `${TEST_FILENAME}.ts`),
        ],
        { cwd: REPOSITORY_ROOT, encoding: "utf8", env: getStandaloneOxcEnvironment() },
      );
      const { diagnostics } = parseMachineJson<{ diagnostics: { code: string; filename: string; message: string }[] }>(
        stdout,
      );
      return diagnostics.filter(({ code }) => code === FUNCTION_STYLE_CODE);
    })();
    return functionStyleDiagnostics
      .filter(({ filename }) => resolve(filename) === resolve(path))
      .map(({ message }) => message);
  };

  beforeAll(() => {
    outsideDirectory = createTempDirectorySync(TEST_FILENAME);
    writeFileSync(join(outsideDirectory, `${TEST_FILENAME}.ts`), "export function a() {\n  return 0;\n}\n");
  });

  afterAll(() => {
    rmSync(outsideDirectory, { force: true, recursive: true });
  });

  test("linting the whole repository", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    expect(readSweepFilePaths("*eslint.config.*")).toStrictEqual([]);
    expect(
      readSweepFilePaths(...CODE_PATHSPECS).filter((path) => ESLINT_DIRECTIVE_REGEX.test(readRepositoryFile(path))),
    ).toStrictEqual([]);
  });

  test("the classic compiler installed nowhere", () => {
    expect.hasAssertions();

    const manifestListings = readSweepFilePaths("*package.json").flatMap((path) => {
      const manifest = parseMachineJson<Manifest>(readRepositoryFile(path));
      return DEPENDENCY_FIELDS.filter((field) => manifest[field]?.[CLASSIC_COMPILER] !== undefined).map(
        (field) => `${path} ${field}`,
      );
    });

    expect(manifestListings).toStrictEqual([]);
  });

  test("a lint tool that needs the classic compiler", () => {
    expect.hasAssertions();

    // A lint tool that loads the classic compiler fails on a module it cannot find, and the failure names that module.
    // The probe is a fresh process started in the workspace with NODE_PATH cleared: vitest's workers point NODE_PATH at
    // Their own dependency folders, which would resolve the compiler from there
    const probe = spawnSync(process.execPath, ["-e", `require("${CLASSIC_COMPILER}")`], {
      cwd: REPOSITORY_ROOT,
      encoding: "utf8",
      env: { ...process.env, NODE_PATH: "" },
    });

    expect(probe.status).not.toBe(0);
    expect(probe.stderr).toContain(`'${CLASSIC_COMPILER}'`);
  });

  test("a function declaration in a hooks module", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    expect(readFunctionStyleMessages(HOOKS_MODULE_PATH)).toStrictEqual([]);
  });

  test("a function declaration outside a hooks module", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    expect(readFunctionStyleMessages(join(outsideDirectory, `${TEST_FILENAME}.ts`))).toStrictEqual([
      "Expected a function expression.",
    ]);
  });
});
