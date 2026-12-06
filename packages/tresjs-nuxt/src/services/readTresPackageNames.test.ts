import { TEST_FILENAME } from "#src/services/constants.test";
import { readTresPackageNames } from "#src/services/readTresPackageNames";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

const writeManifest = async (directory: string, manifest: object) => {
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "package.json"), JSON.stringify(manifest));
};

describe(readTresPackageNames, () => {
  const version = "";
  let workspaceDirectory: string;

  beforeEach(async () => {
    workspaceDirectory = await mkdtemp(join(tmpdir(), TEST_FILENAME));
  });

  afterEach(async () => {
    await rm(workspaceDirectory, { force: true, recursive: true });
  });

  test("returns the app's and its parent's @tresjs packages, excluding core, once each", async () => {
    expect.hasAssertions();

    const appDirectory = join(workspaceDirectory, "app");
    await writeManifest(workspaceDirectory, {
      devDependencies: { "@tresjs/cientos": version, "@tresjs/tweakpane": version },
    });
    await writeManifest(appDirectory, {
      dependencies: { "@tresjs/core": version, "@tresjs/tweakpane": version, lodash: version },
    });

    await expect(readTresPackageNames(appDirectory)).resolves.toStrictEqual(["@tresjs/tweakpane", "@tresjs/cientos"]);
  });
});
