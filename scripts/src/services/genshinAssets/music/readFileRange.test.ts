import { readFileRange } from "#src/services/genshinAssets/music/readFileRange";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readFileRange, () => {
  let directory: string;
  let path: string;

  beforeEach(() => {
    directory = createTempDirectorySync("read-file-range-");
    path = join(directory, "a");
    writeFileSync(path, Buffer.from([0, 1, 2, 3, 4, 5]));
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("reads the range", async () => {
    expect.hasAssertions();

    await using file = await open(path);

    await expect(readFileRange(file, path, 2, 3)).resolves.toStrictEqual(Buffer.from([2, 3, 4]));
  });

  test("throws when the file ends before the range", async () => {
    expect.hasAssertions();

    await using file = await open(path);

    await expect(readFileRange(file, "a", 4, 4)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, ends before byte 8]`,
    );
  });
});
