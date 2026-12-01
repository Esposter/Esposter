import { SumeruPartFamily } from "#src/models/sumeru/SumeruPartFamily";
import { GROUND_MESH_REGEX } from "#src/services/constants";

// The game's meshes each family of Sumeru City's parts stands in for, by name: its terrain tiles, and the city's houses
// And the Akademiya's terraces the kit's buildings stand in for, under Sumeru's code
export const SumeruPartFamilyMeshRegexMap: Record<SumeruPartFamily, RegExp> = {
  [SumeruPartFamily.Buildings]: /^Area_Xm_Build_/u,
  [SumeruPartFamily.Ground]: GROUND_MESH_REGEX,
};
