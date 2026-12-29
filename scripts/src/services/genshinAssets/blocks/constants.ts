import { AnimeStudioGroupType } from "#src/models/genshinAssets/shared/AnimeStudioGroupType";

// The code an extraction's outputs depend on, whose commits the stamp beside them lists against: the extraction's own
// Steps, its cube maps' with the property a material names its own by, the open world's with its far models and its
// Lamps, and the shared readers, component map and models all of them run on, with the landmark roots the component map
// Takes from beside the landmarks' fit
export const EXTRACT_PRODUCER_PATHS: string[] = [
  "scripts/src/models/genshinAssets/fit/CrystalShaderProperty.ts",
  "scripts/src/models/genshinAssets/lamps",
  "scripts/src/models/genshinAssets/shared",
  "scripts/src/models/genshinAssets/world",
  "scripts/src/models/recreation/animeStudio",
  "scripts/src/services/genshinAssets/blocks",
  "scripts/src/services/genshinAssets/cubeMaps",
  "scripts/src/services/genshinAssets/farModels",
  "scripts/src/services/genshinAssets/lamps",
  "scripts/src/services/genshinAssets/landmarks/LandmarkModelRootMap.ts",
  "scripts/src/services/genshinAssets/shared",
  "scripts/src/services/genshinAssets/world",
];

export const GROUP_BY_TYPE: string[] = ["--group_assets", AnimeStudioGroupType.ByType];

export const SOURCE_PREFIX = '"Source": "';
export const BLOCKS_DIRECTORY_NAME = "blocks";
