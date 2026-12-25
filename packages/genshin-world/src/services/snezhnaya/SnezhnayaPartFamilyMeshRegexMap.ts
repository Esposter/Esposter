import { SnezhnayaPartFamily } from "#src/models/snezhnaya/SnezhnayaPartFamily";
import { GROUND_MESH_REGEX } from "#src/services/constants";

// The game's meshes each family of Everfrozen Earth's parts stands in for, by name: its terrain tiles, and under any
// Region's code, where the export borrows another's, the buildings, stairs, paving, railway viaducts, lamps and props
// Its people built and the rocks and cliffs they stand on
export const SnezhnayaPartFamilyMeshRegexMap: Record<SnezhnayaPartFamily, RegExp> = {
  [SnezhnayaPartFamily.Ground]: GROUND_MESH_REGEX,
  [SnezhnayaPartFamily.Lofts]: /^Area_[A-Za-z]+_(?:Berg|Build|Gigas|Light|Plot|Prop|Rock|Stairs|Stone)_(?!.*_Ocl$)/u,
};
