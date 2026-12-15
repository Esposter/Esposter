import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe } from "vitest";

// An asset index of the lines given, written to a temporary folder before the suite's tests and removed after them.
// The hooks are registered here, so the suite reads the index's path through the getter it is answered
export const setupIndexFixture = (prefix: string, lines: string[]): (() => string) => {
  let directory = "";
  let indexPath = "";

  beforeAll(async () => {
    directory = await createTempDirectory(prefix);
    indexPath = join(directory, "index.tsv");
    await writeFile(indexPath, `${lines.join("\n")}\n`);
  });

  afterAll(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  return () => indexPath;
};

describe.todo("setupIndexFixture");
