import { GCSIM_CHARACTERS_PATH } from "#src/services/genshinAssets/kits/constants";
import { GCSIM_TEST_CHARACTER_FOLDER } from "#src/services/genshinAssets/kits/gcsim/constants.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe } from "vitest";

// A directory holding one character's Go file of the given name and source, under the folder a gcsim suite reads
export const createGcsimDirectory = (fileName: string, source: string) => {
  const directory = createTempDirectorySync(TEST_FILENAME);
  mkdirSync(join(directory, GCSIM_CHARACTERS_PATH, GCSIM_TEST_CHARACTER_FOLDER), { recursive: true });
  writeFileSync(join(directory, GCSIM_CHARACTERS_PATH, GCSIM_TEST_CHARACTER_FOLDER, fileName), source);
  return directory;
};

describe.todo("createGcsimDirectory");
