import { MODEL_SUFFIX } from "#src/services/genshinAssets/weapons/constants";

// What the root of a weapon's prefab can be named, by its texture folder
export const getPrefabNames = (folder: string): string[] => [folder, `${folder}${MODEL_SUFFIX}`];
