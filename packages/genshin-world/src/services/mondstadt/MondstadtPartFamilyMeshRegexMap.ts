import { MondstadtPartFamily } from "#src/models/mondstadt/MondstadtPartFamily";
import { GROUND_MESH_REGEX } from "#src/services/constants";

// The game's meshes each family of Mondstadt City's parts stands in for, by name: its terrain tiles, and the city's
// Buildings by Mondstadt's code in the game's mesh names, which spells it "MdBuild" and "Mdbuild" both
export const MondstadtPartFamilyMeshRegexMap: Record<MondstadtPartFamily, RegExp> = {
  [MondstadtPartFamily.Buildings]: /^Area_Md[Bb]uild_/u,
  [MondstadtPartFamily.Ground]: GROUND_MESH_REGEX,
};
