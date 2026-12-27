import { UNDRAWN_STAGE_PLANES_MESH_REGEX } from "#src/services/constants";

// The rest of Everfrozen Earth's exports, which the world does not draw yet, by kind: with the families, every renderer
// Of the region's witness is claimed once
export const SnezhnayaUndrawnMeshRegexMap: Record<string, RegExp> = {
  // Every effect but the glow discs, which the halos stand in for
  effects: /^Eff_(?!Stages_Lighting_GlowPro_)/u,
  // The copies the game hides what stands behind a building by, which it never draws itself
  occluders: /^Area_[A-Za-z]+_\w+_Ocl$/u,
  plants: /^(?:Area_Zd_Grass|Area_Zd_Lvy|Stages_Lvy)_/u,
  roots: /^Area_[A-Za-z]+_Stem_/u,
  stagePlanes: UNDRAWN_STAGE_PLANES_MESH_REGEX,
  // The planes and boxes the game lights a room by, which draw nothing themselves
  stageVolumes: /^Stages_(?:BigWorld|Lighting)_/u,
};
