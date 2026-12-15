import { MAIN_BRANCH } from "#src/services/shared/constants";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { runGit } from "#src/services/shared/runGit";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, vi } from "vitest";

const EPOCH = new Date(0).toISOString();

const CLONE_DIRECTORY = TEST_FILENAME;
// A bare repository is named with the `.git` suffix git gives one, beside the clone it serves
const ORIGIN_DIRECTORY = `${TEST_FILENAME}.git`;

// A real repository per test — a bare `origin` and one clone whose `main` is published — so the git commands under
// Test are proved against git itself rather than against a transcript of what git would say. The pair
// Is built by git once per file and copied before each test: a copy is a file walk where a build is a dozen
// Spawns, and the clone names its origin by the relative path the copy preserves. Every commit is dated at the
// Epoch, so a sha is a function of its content and a message naming one can be snapshotted.
export const setupFixtureRepository = (): {
  commitFile: (path: string, content: string) => string;
  commitFiles: (paths: string[], content: string) => string;
  deleteFile: (path: string) => string;
  getCwd: () => string;
  installPreReceiveHook: (script: string) => void;
  moveFile: (from: string, to: string) => string;
  publish: (branch: string, ref: string) => string;
  readSha: (ref: string) => string;
  switchTo: (ref: string) => void;
} => {
  let template: string;
  let directory: string;
  let cwd: string;
  let origin: string;

  // The stubs are cleared after every test, so the template build and each test stub the dates for themselves
  beforeAll(() => {
    vi.stubEnv("GIT_AUTHOR_DATE", EPOCH);
    vi.stubEnv("GIT_COMMITTER_DATE", EPOCH);
    template = createTempDirectorySync(TEST_FILENAME);
    cwd = join(template, CLONE_DIRECTORY);
    runGit(["init", "--quiet", "--bare", "--initial-branch", MAIN_BRANCH, join(template, ORIGIN_DIRECTORY)]);
    runGit(["init", "--quiet", "--initial-branch", MAIN_BRANCH, cwd]);
    runGit(["config", "user.name", "fixture"], cwd);
    runGit(["config", "user.email", "fixture@example.com"], cwd);
    // A signature is part of the commit object, so a machine that signs by default would hash every fixture
    // Commit differently from the shas the snapshots hold
    runGit(["config", "commit.gpgsign", "false"], cwd);
    // A machine's autocrlf rewrites the line endings of a checked-out file, so a test reading the working tree
    // Would see that setting rather than what was committed
    runGit(["config", "core.autocrlf", "false"], cwd);
    runGit(["remote", "add", "origin", `../${ORIGIN_DIRECTORY}`], cwd);
    commitFile(".gitignore", "");
    publish(MAIN_BRANCH, "HEAD");
  });

  beforeEach(() => {
    vi.stubEnv("GIT_AUTHOR_DATE", EPOCH);
    vi.stubEnv("GIT_COMMITTER_DATE", EPOCH);
    directory = createTempDirectorySync(TEST_FILENAME);
    cpSync(template, directory, { recursive: true });
    cwd = join(directory, CLONE_DIRECTORY);
    origin = join(directory, ORIGIN_DIRECTORY);
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  afterAll(() => {
    rmSync(template, { force: true, recursive: true });
  });

  const readSha = (ref: string): string => runGit(["rev-parse", ref], cwd).trim();
  // Every commit is titled by the paths it touches — a subject is never read, so it carries nothing else
  const commitFiles = (paths: string[], content: string): string => {
    for (const path of paths) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), content);
    }
    runGit(["add", "--all"], cwd);
    runGit(["commit", "--quiet", "--message", paths.join(" ")], cwd);
    return readSha("HEAD");
  };
  const commitFile = (path: string, content: string): string => commitFiles([path], content);
  const deleteFile = (path: string): string => {
    runGit(["rm", "--quiet", path], cwd);
    runGit(["commit", "--quiet", "--message", path], cwd);
    return readSha("HEAD");
  };
  const moveFile = (from: string, to: string): string => {
    mkdirSync(dirname(join(cwd, to)), { recursive: true });
    runGit(["mv", from, to], cwd);
    runGit(["commit", "--quiet", "--message", to], cwd);
    return readSha("HEAD");
  };
  // Publishing is what gives a branch its `origin/<branch>` ref, which is the only form the readers here take
  const publish = (branch: string, ref: string): string => {
    runGit(["push", "--quiet", "origin", `${ref}:refs/heads/${branch}`], cwd);
    return readSha(`origin/${branch}`);
  };
  const switchTo = (ref: string): void => {
    runGit(["switch", "--quiet", "--detach", ref], cwd);
  };
  // What `origin` does while a push is in flight — the one moment a real remote can be made to move or refuse
  const installPreReceiveHook = (script: string): void => {
    writeFileSync(
      join(origin, "hooks", "pre-receive"),
      `#!/bin/sh
${script}
`,
      { mode: 0o755 },
    );
  };

  return {
    commitFile,
    commitFiles,
    deleteFile,
    getCwd: () => cwd,
    installPreReceiveHook,
    moveFile,
    publish,
    readSha,
    switchTo,
  };
};

describe.todo("setupFixtureRepository");
