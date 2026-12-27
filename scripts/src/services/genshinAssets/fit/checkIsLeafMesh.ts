import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";

// A tree's leaves, which the game draws as cards cut by their texture
export const checkIsLeafMesh = createMeshFamilyCheck(/^Area_[A-Za-z]+_Tree_.*_Leaf_/u);
