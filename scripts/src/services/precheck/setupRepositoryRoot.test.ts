import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe } from "vitest";

// A temporary repository root for a suite's REPOSITORY_ROOT mock, removed once the file's suites have run.
// The mock's factory reads the root when the suite's imports load, so a suite calls this from `vi.hoisted`.
export const setupRepositoryRoot = (prefix: string): string => {
  const repositoryRoot = mkdtempSync(join(tmpdir(), prefix));

  afterAll(() => {
    rmSync(repositoryRoot, { force: true, recursive: true });
  });

  return repositoryRoot;
};

describe.todo("setupRepositoryRoot");
