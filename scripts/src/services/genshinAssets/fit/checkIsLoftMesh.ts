import { checkIsRockMesh } from "#src/services/genshinAssets/fit/checkIsRockMesh";
import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";

// A mesh of what people built in a region, of the families `Area_<code>_Build_`, `_Stairs_`, `_Plot_`, `_Gigas_`,
// `_Light_` and `_Prop_`: its buildings and stairs, its paving, its viaducts, its lamps and its furnishings.
// The copy the game hides what stands behind a building by is never drawn, so it is left out
const checkIsBuiltMesh = createMeshFamilyCheck(/^Area_[A-Za-z]+_(?:Build|Gigas|Light|Plot|Prop|Stairs)_/u, /_Ocl$/u);
// A mesh drawn as lofts: what people built, and the rocks and cliffs it stands on
export const checkIsLoftMesh = (mesh: string): boolean => checkIsBuiltMesh(mesh) || checkIsRockMesh(mesh);
