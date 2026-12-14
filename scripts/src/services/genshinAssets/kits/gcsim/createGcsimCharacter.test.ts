import { GCSIM_CONFIG_FILE } from "#src/services/genshinAssets/kits/constants";
import { GCSIM_TEST_CHARACTER_FOLDER } from "#src/services/genshinAssets/kits/gcsim/constants.test";
import { readGcsimCharacter } from "#src/services/genshinAssets/kits/gcsim/readGcsimCharacter";
import { describe } from "vitest";

// The character a gcsim suite reads, with one Go file of the given name and source beside its config
export const createGcsimCharacter = (fileName: string, source: string) =>
  readGcsimCharacter(
    GCSIM_TEST_CHARACTER_FOLDER,
    new Map([
      [fileName, source],
      [GCSIM_CONFIG_FILE, "name: aino\n"],
    ]),
  );

describe.todo("createGcsimCharacter");
