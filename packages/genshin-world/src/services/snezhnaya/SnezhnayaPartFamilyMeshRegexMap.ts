import { SnezhnayaPartFamily } from "#src/models/snezhnaya/SnezhnayaPartFamily";
import { GROUND_MESH_REGEX, HALO_MESH_REGEX, LOFT_MESH_REGEX } from "#src/services/constants";

// The game's meshes each family of Everfrozen Earth's parts stands in for, by name
export const SnezhnayaPartFamilyMeshRegexMap: Record<SnezhnayaPartFamily, RegExp> = {
  [SnezhnayaPartFamily.Ground]: GROUND_MESH_REGEX,
  [SnezhnayaPartFamily.Halos]: HALO_MESH_REGEX,
  [SnezhnayaPartFamily.Lofts]: LOFT_MESH_REGEX,
};
