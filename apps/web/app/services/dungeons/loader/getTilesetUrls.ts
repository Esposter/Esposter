import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { getDungeonsUrl } from "#src/services/dungeons/loader/getDungeonsUrl";
import { trimFileExtension } from "#src/util/file/trimFileExtension";
import { getFilename } from "@esposter/shared";

// The url of each tileset's Tiled definition, keyed by the tileset's name: its file's name without the extension
export const getTilesetUrls = (origin: string): Record<string, string> =>
  Object.fromEntries(
    Object.values(DungeonsKeys)
      .filter((key) => key.endsWith(".tsx"))
      .map((key) => [trimFileExtension(getFilename(key)), getDungeonsUrl(origin, key)]),
  );
