import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { readDeletedPaths } from "#src/services/sweeps/readDeletedPaths";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";

describe(readDeletedPaths, () => {
  const TEST_PREFIX = "deleted-";
  const KEPT_FILENAME = TEST_FILENAME;
  const NESTED_DIRECTORY = "c";
  const DELETED_FILENAME = "b";
  const GONE_DIRECTORY = "d";
  const getRoot = setupTemporaryRoot(TEST_PREFIX);

  beforeEach(() => {
    writeFileSync(join(getRoot(), KEPT_FILENAME), "");
    mkdirSync(join(getRoot(), NESTED_DIRECTORY));
    writeFileSync(join(getRoot(), NESTED_DIRECTORY, KEPT_FILENAME), "");
  });

  test("names the listed paths whose files are gone, and no others", () => {
    expect.hasAssertions();

    expect(
      readDeletedPaths([KEPT_FILENAME, `${NESTED_DIRECTORY}/${KEPT_FILENAME}`, DELETED_FILENAME], getRoot()),
    ).toStrictEqual(new Set([DELETED_FILENAME]));
  });

  test("names every listed path under a directory that is gone", () => {
    expect.hasAssertions();

    expect(
      readDeletedPaths([`${GONE_DIRECTORY}/${KEPT_FILENAME}`, `${GONE_DIRECTORY}/${DELETED_FILENAME}`], getRoot()),
    ).toStrictEqual(new Set([`${GONE_DIRECTORY}/${DELETED_FILENAME}`, `${GONE_DIRECTORY}/${KEPT_FILENAME}`]));
  });

  test("names every listed path under a directory that a file has replaced", () => {
    expect.hasAssertions();

    writeFileSync(join(getRoot(), GONE_DIRECTORY), "");

    expect(readDeletedPaths([`${GONE_DIRECTORY}/${KEPT_FILENAME}`], getRoot())).toStrictEqual(
      new Set([`${GONE_DIRECTORY}/${KEPT_FILENAME}`]),
    );
  });
});
