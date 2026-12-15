import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(writeJsonFile, () => {
  const SET = { a: 0, b: "", c: [0, 1], d: [-1, 0] };
  let directory: string;

  beforeEach(() => {
    directory = createTempDirectorySync("write-json-file-");
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("writes the formatter's form rather than JSON.stringify's", () => {
    expect.hasAssertions();

    const path = join(directory, `${TEST_FILENAME}.json`);
    writeJsonFile(path, [SET]);

    expect(readFileSync(path, "utf8")).toBe('[{ "a": 0, "b": "", "c": [0, 1], "d": [-1, 0] }]\n');
  });

  test("a second write of the same data leaves the file byte-identical", () => {
    expect.hasAssertions();

    const path = join(directory, TEST_FILENAME, `${TEST_FILENAME}.json`);
    writeJsonFile(path, [SET]);
    const firstContent = readFileSync(path, "utf8");
    writeJsonFile(path, [SET]);

    expect(readFileSync(path, "utf8")).toBe(firstContent);
  });
});
