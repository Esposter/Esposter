/* oxlint-disable sequential-loops/no-await-in-loop -- Async iteration: each bank is yielded as it is read, and one
   package is held open at a time with its banks read in turn from its one handle */
import { readFileRange } from "#src/services/genshinAssets/music/readFileRange";
import { readGameAudioPackages } from "#src/services/genshinAssets/music/readGameAudioPackages";
import { SOUND_BANK_PACKAGE_PATTERN } from "#src/services/genshinAssets/shared/constants";
import { open } from "node:fs/promises";

// Every sound bank of every installed bank package, one at a time, each package held open while its banks are read
export const readGameSoundBanks = async function* (): AsyncGenerator<Buffer> {
  for (const { audioPackage, path } of await readGameAudioPackages(SOUND_BANK_PACKAGE_PATTERN)) {
    await using file = await open(path);
    for (const { offset, size } of audioPackage.banks) yield await readFileRange(file, path, offset, size);
  }
};
