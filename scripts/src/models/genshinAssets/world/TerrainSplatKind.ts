// The kind a terrain tile's splat layer names, the material class the game's terrain shader draws it as. Read off every
// Region's tiles against their layers' diffuse textures: every kind-1 layer is a grass, kind 2 a soil or dirt, kind 3 a
// Stone, rock or gravel (the roads among them), kind 4 Windrise's one snow, kind 7 a sand, kind 22 Sumeru's desert and
// Kind 28 Snezhnaya's own snow, flat and windblown
export const TerrainSplatKind = { Grass: 1, Soil: 2, Stone: 3, Snow: 4, Sand: 7, Desert: 22, DeepSnow: 28 } as const;
export type TerrainSplatKind = (typeof TerrainSplatKind)[keyof typeof TerrainSplatKind];
