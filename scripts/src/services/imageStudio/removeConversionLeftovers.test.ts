import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(removeConversionLeftovers, () => {
  let directory = "";

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "remove-conversion-leftovers-"));
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("only the selected build and its marker are kept", async () => {
    expect.hasAssertions();

    const workDirectory = join(directory, "work");
    const buildDirectories = [join(directory, "int4"), join(directory, "int8")];
    await Promise.all(
      [workDirectory, ...buildDirectories].map(async (output) => {
        await mkdir(output);
        await writeFile(join(output, TEST_FILENAME), "");
        await writeFile(`${output}.complete`, "");
      }),
    );

    await removeConversionLeftovers(workDirectory, buildDirectories, join(directory, "int8"));

    await expect(readdir(directory)).resolves.toStrictEqual(["int8", "int8.complete"]);
  });
});
