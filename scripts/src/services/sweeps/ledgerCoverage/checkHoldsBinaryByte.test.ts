import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { BINARY_BYTE, CHUNK_BYTES } from "#src/services/sweeps/constants";
import { checkHoldsBinaryByte } from "#src/services/sweeps/ledgerCoverage/checkHoldsBinaryByte";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(checkHoldsBinaryByte, () => {
  let directory: string;

  beforeEach(() => {
    directory = createTempDirectorySync("check-holds-binary-byte-");
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  // A file one byte longer than a chunk, the NUL in its last byte, so a check that read only the first chunk would
  // Miss it
  test.each([
    ["a NUL past the first chunk", Buffer.concat([Buffer.alloc(CHUNK_BYTES, " "), Buffer.from([BINARY_BYTE])]), true],
    ["no NUL in the whole file", Buffer.alloc(CHUNK_BYTES + 1, " "), false],
  ])("finds %s", (_description, contents, expected) => {
    expect.hasAssertions();

    const path = join(directory, TEST_FILENAME);
    writeFileSync(path, contents);

    expect(checkHoldsBinaryByte(path)).toBe(expected);
  });
});
