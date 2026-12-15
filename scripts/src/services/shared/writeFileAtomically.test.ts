import { writeFileAtomically } from "#src/services/shared/writeFileAtomically";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(writeFileAtomically, () => {
  const TEST_PREFIX = "file-";
  const NESTED_DIRECTORY = "nested";
  const FILENAME = "file.json";
  let root: string;

  beforeEach(() => {
    root = createTempDirectorySync(TEST_PREFIX);
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  test("replaces the file, creating its directory and leaving no temporary file beside it", () => {
    expect.hasAssertions();

    const path = join(root, NESTED_DIRECTORY, FILENAME);
    writeFileAtomically(path, "a");
    writeFileAtomically(path, "b");

    expect(readFileSync(path, "utf8")).toBe("b");
    expect(readdirSync(join(root, NESTED_DIRECTORY))).toStrictEqual([FILENAME]);
  });
});
