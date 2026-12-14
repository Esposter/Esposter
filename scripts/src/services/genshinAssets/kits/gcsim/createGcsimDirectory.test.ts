import { GCSIM_TEST_CHARACTER_FOLDER } from "#src/services/genshinAssets/kits/gcsim/constants.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe } from "vitest";

// A directory holding one character's Go file of the given name and source, under the folder a gcsim suite reads
export const createGcsimDirectory = (fileName: string, source: string) => {
  const directory = mkdtempSync(join(tmpdir(), TEST_FILENAME));
  mkdirSync(join(directory, "internal", "characters", GCSIM_TEST_CHARACTER_FOLDER), { recursive: true });
  writeFileSync(join(directory, "internal", "characters", GCSIM_TEST_CHARACTER_FOLDER, fileName), source);
  return directory;
};

describe.todo("createGcsimDirectory");
