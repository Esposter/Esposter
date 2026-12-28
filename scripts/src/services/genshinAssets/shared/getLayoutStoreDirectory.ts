import {
  ANIMESTUDIO_CLI_PATH,
  LAYOUT_ASSET_TYPES,
  LAYOUT_STORES_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getContentAddress } from "@esposter/shared-node/cache";
import { glob } from "node:fs/promises";
import { dirname, join } from "node:path";

// The exporter's own two libraries, beside its launcher or in a folder under it. A rebuild of them leaves the
// Launcher's bytes as they were
const EXPORTER_LIBRARIES_GLOB = "**/AnimeStudio{,.CLI}.dll";
const HASH_LENGTH = 8;
// Where the layout dump of each of the game's blocks is kept for every component that reads it, in a folder of the
// Game's version, the exporter's build and the asset types dumped, which are all a dump depends on
export const getLayoutStoreDirectory = async (): Promise<string> => {
  const directory = dirname(ANIMESTUDIO_CLI_PATH);
  const libraries = await Array.fromAsync(glob(EXPORTER_LIBRARIES_GLOB, { cwd: directory }));
  if (libraries.length === 0)
    throw new InvalidOperationError(Operation.Read, directory, "holds no library of the exporter's");
  const [gameVersion, ...hashes] = await Promise.all([
    readGameVersion(),
    ...libraries.toSorted().map((library) => getFileSha256(join(directory, library))),
  ]);
  hashes.push(getContentAddress(LAYOUT_ASSET_TYPES.toSorted().join(",")));
  return join(LAYOUT_STORES_DIRECTORY, [gameVersion, ...hashes.map((hash) => hash.slice(0, HASH_LENGTH))].join("-"));
};
