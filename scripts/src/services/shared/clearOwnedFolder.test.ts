import { clearOwnedFolder } from "#src/services/shared/clearOwnedFolder";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

// A fixture is written raw: the writers' own JSON writer formats each file through the repository's formatter, which a
// Clearing test does not need and which is slow under a loaded machine
const writeFixture = (path: string): void => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, "");
};

describe(clearOwnedFolder, () => {
  let root: string;

  beforeEach(() => {
    root = createTempDirectorySync("clear-owned-folder-");
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  test("re-extracting leaves no stale file", async () => {
    expect.hasAssertions();

    const folder = join(root, TEST_FILENAME);
    writeFixture(join(folder, TEST_FILENAME, TEST_FILENAME));

    await clearOwnedFolder(folder);
    writeFixture(join(folder, `${TEST_FILENAME}.json`));

    expect(readdirSync(folder)).toStrictEqual([`${TEST_FILENAME}.json`]);
  });

  test("a writer clears only the folder it owns", async () => {
    expect.hasAssertions();

    const folder = join(root, TEST_FILENAME);
    const sibling = join(root, `${TEST_FILENAME}.json`);
    writeFixture(join(folder, TEST_FILENAME, TEST_FILENAME));
    writeFixture(join(sibling, TEST_FILENAME));

    await clearOwnedFolder(folder);

    expect(readdirSync(sibling)).toStrictEqual([TEST_FILENAME]);
  });
});
