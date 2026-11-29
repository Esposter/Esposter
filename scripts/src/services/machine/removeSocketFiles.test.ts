import { rmSync } from "node:fs";
import { describe } from "vitest";

// A socket a killed holder left is a file on POSIX, which no release of the suite's own removes
export const removeSocketFiles = (path: string, takeoverPath: string): void => {
  if (process.platform === "win32") return;
  rmSync(path, { force: true });
  rmSync(takeoverPath, { force: true });
};

describe.todo("removeSocketFiles");
