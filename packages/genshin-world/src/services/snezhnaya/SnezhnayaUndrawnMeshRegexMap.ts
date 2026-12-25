import { UNDRAWN_EFFECTS_MESH_REGEX, UNDRAWN_STAGE_PLANES_MESH_REGEX } from "#src/services/constants";

// The rest of Everfrozen Earth's exports, which the world does not draw yet, by kind, under any region's code where the
// Export borrows another's: with the family, every renderer of the region's witness is claimed once. The buildings are
// Snezhnograd's own among them, which the capital kit's hall is not matched to yet
export const SnezhnayaUndrawnMeshRegexMap: Record<string, RegExp> = {
  buildings: /^Area_(?:Common|Zd)_(?:Build|Stairs)_/u,
  effects: UNDRAWN_EFFECTS_MESH_REGEX,
  lights: /^Area_Zd_Light_/u,
  plants: /^Area_Zd_(?:Grass|Lvy)_/u,
  plot: /^Area_Zd_Plot_/u,
  props: /^Area_[A-Za-z]+_Prop_/u,
  // The railway viaducts' track, spans and supports
  railway: /^Area_Zd_Gigas_/u,
  rocks: /^Area_[A-Za-z]+_(?:Berg|Rock|Stone)_/u,
  stagePlanes: UNDRAWN_STAGE_PLANES_MESH_REGEX,
};
