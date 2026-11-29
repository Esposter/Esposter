import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach } from "vitest";

// A temporary root each test writes into, removed after it.
// It registers its own hooks, so it must be called at the top of the suite, before the suite's own hooks.
// It returns a getter for the root, since each test gets its own root.
export const setupTemporaryRoot = (prefix: string): (() => string) => {
  let root: string;

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  return () => root;
};
