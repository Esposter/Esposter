import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync } from "node:fs";
import { afterAll, describe } from "vitest";

// A temporary repository root for a suite's REPOSITORY_ROOT mock, removed once the file's suites have run.
// The mock's factory reads the root when the suite's imports load, so a suite calls this from `vi.hoisted`.
export const setupRepositoryRoot = (prefix: string): string => {
  const repositoryRoot = createTempDirectorySync(prefix);

  afterAll(() => {
    rmSync(repositoryRoot, { force: true, recursive: true });
  });

  return repositoryRoot;
};

describe.todo("setupRepositoryRoot");
