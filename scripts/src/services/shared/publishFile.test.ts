import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { publishFile } from "#src/services/shared/publishFile";
import { getResultAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

describe(publishFile, () => {
  let directory: string;

  beforeAll(async () => {
    directory = await createTempDirectory(TEST_FILENAME);
  });

  afterAll(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("two writers of one path leave it whole and no partial file beside it", async () => {
    expect.hasAssertions();

    const writerDirectory = join(directory, TEST_FILENAME);
    const path = join(writerDirectory, TEST_FILENAME);
    const data = "{}".repeat(1024 ** 2);
    await Promise.all([publishFile(path, data), publishFile(path, data)]);

    await expect(readFile(path, "utf8")).resolves.toBe(data);
    await expect(readdir(writerDirectory)).resolves.toStrictEqual([TEST_FILENAME]);
  });

  test("a failed move removes its partial file", async () => {
    expect.hasAssertions();

    const failureDirectory = join(directory, `${TEST_FILENAME}.json`);
    const path = join(failureDirectory, TEST_FILENAME);
    await mkdir(join(path, TEST_FILENAME), { recursive: true });

    // The move's error names the platform's own code and the partial file's random name, so only its failing is
    // Asserted
    const isPublished = await getResultAsync(() => publishFile(path, "{}")).match(
      () => true,
      () => false,
    );

    expect(isPublished).toBe(false);
    await expect(readdir(failureDirectory)).resolves.toStrictEqual([TEST_FILENAME]);
  });
});
