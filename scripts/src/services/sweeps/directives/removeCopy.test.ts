import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { removeCopy } from "#src/services/sweeps/directives/removeCopy";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(removeCopy, () => {
  let directory: string;

  beforeEach(() => {
    directory = realpathSync(createTempDirectorySync("remove-copy-"));
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  // A link is removed by itself, so the folder it names outside the copy is what a removal that followed it would lose
  test("removing the copy leaves the link targets intact", () => {
    expect.hasAssertions();

    const target = join(directory, "target");
    const copy = join(directory, "copy");
    mkdirSync(target);
    writeFileSync(join(target, `${TEST_FILENAME}.ts`), TEST_FILENAME);
    mkdirSync(join(copy, "tree", "node_modules"), { recursive: true });
    symlinkSync(target, join(copy, "tree", "node_modules", "linked"), "junction");

    removeCopy(copy);

    expect(existsSync(copy)).toBe(false);
    expect(readFileSync(join(target, `${TEST_FILENAME}.ts`), "utf8")).toBe(TEST_FILENAME);
  });
});
