import { checkIsRockMesh } from "#src/services/genshinAssets/fit/checkIsRockMesh";
import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";

// A mesh of what people built in a region, of the families `Area_<code>_Build_`, `_Stairs_`, `_Plot_`, `_Gigas_`,
// `_Light_` and `_Prop_`: its buildings and stairs, its paving, its viaducts, its lamps and its furnishings.
// The copy the game hides what stands behind a building by is never drawn, so it is left out
const checkIsBuiltMesh = createMeshFamilyCheck(/^Area_[A-Za-z]+_(?:Build|Gigas|Light|Plot|Prop|Stairs)_/u, /_Ocl$/u);
// A tree's trunk and its boughs under snow, which the game models solid. Its leaves are cards cut by their texture,
// Which a loft cannot hold
const checkIsSolidTreeMesh = createMeshFamilyCheck(/^Area_[A-Za-z]+_Tree_/u, /_Leaf_/u);
// A mesh drawn as lofts: what people built, the trees round it, and the rocks and cliffs it stands on
export const checkIsLoftMesh = (mesh: string): boolean =>
  checkIsBuiltMesh(mesh) || checkIsSolidTreeMesh(mesh) || checkIsRockMesh(mesh);
