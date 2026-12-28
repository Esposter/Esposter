import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";

// A prefab the world places: the file it is, and that file's one object with no parent
export interface PrefabFile {
  file: AssetFile;
  root: AssetRoot;
}
