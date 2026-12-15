/* oxlint-disable no-restricted-imports -- exception: this package cannot depend on shared-node (a published plugin or
   the shared configuration), so its test keeps the operating system's temp folder */
import { VOICE_MODEL_ID } from "#src/services/constants";
import { TEST_FILENAME } from "#src/services/constants.test";
import { deleteSupersededModels } from "#src/services/deleteSupersededModels";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(deleteSupersededModels, () => {
  const modelsDirectory = mkdtempSync(join(tmpdir(), "genshin-persona-"));
  const [currentOwner = "", currentRepository = ""] = VOICE_MODEL_ID.split("/");
  const supersededOwner = TEST_FILENAME;
  const supersededRepository = TEST_FILENAME;

  beforeEach(() => {
    for (const path of [
      join(modelsDirectory, currentOwner, currentRepository),
      join(modelsDirectory, currentOwner, supersededRepository),
      join(modelsDirectory, supersededOwner, supersededRepository),
    ])
      mkdirSync(path, { recursive: true });
  });

  afterEach(() => {
    rmSync(modelsDirectory, { force: true, recursive: true });
  });

  test("removes every checkpoint the model id no longer names, under its owner and under another", () => {
    expect.hasAssertions();

    deleteSupersededModels(modelsDirectory);

    expect(readdirSync(modelsDirectory)).toStrictEqual([currentOwner]);
    expect(readdirSync(join(modelsDirectory, currentOwner))).toStrictEqual([currentRepository]);
  });

  // The first load on a machine runs before anything has been downloaded, so the cache is not there to sweep
  test("sweeps a cache that does not exist yet", () => {
    expect.hasAssertions();

    const missingDirectory = join(modelsDirectory, supersededOwner, currentRepository);
    deleteSupersededModels(missingDirectory);

    expect(existsSync(missingDirectory)).toBe(false);
  });
});
