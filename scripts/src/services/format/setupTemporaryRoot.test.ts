import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe } from "vitest";

// A temporary folder each test gets its own of, under its physical path: the formatter matches its ignore patterns
// Against the path it resolves, which a symlinked temporary folder would not name. Returns a getter for the folder
export const setupTemporaryRoot = (): (() => string) => {
  let root: string;

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "format-")));
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  return () => root;
};

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("setupTemporaryRoot");
