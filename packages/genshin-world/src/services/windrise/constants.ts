import type { GradeOptions, GrassRing, GroundPoint, RampOptions } from "genshin-engine";

export const WINDRISE_SEED = 0;
// The folder Windrise's exports are extracted into, which the world reads them from under a host that serves them
export const WINDRISE_SCENE_EXPORT_COMPONENT = "windrise";
// Clear shallows over the pale bed turning a deep blue in the middle, as Mondstadt's lakes read, and a green haze
// Under the surface
export const WATER_SHALLOW_COLOR = 0x5fd3c8;
export const WATER_DEEP_COLOR = 0x1d5fa8;
export const WATER_DEEP_DEPTH = 6;
export const WATER_FOAM_DEPTH = 0.6;
export const WATER_CAUSTIC_STRENGTH = 0.35;
export const UNDERWATER_FOG_COLOR = 0x1f7a86;
export const UNDERWATER_FOG_DENSITY = 0.08;
// How far the sun and the god rays' sun stand from what they look at
export const SUN_DISTANCE = 120;
export const RIM_STRENGTH = 0.55;
// Where a character starts in Windrise: on the slope before the statue, its back to
// The camera as the game shows a character
export const WINDRISE_START_POINT: GroundPoint = { x: 36, z: 12 };
// The oak's bark is its trunk and its leaves are its cards, each the export's mesh of that name
export const OAK_BARK_PART = "Stages_Unique_CyTree01_Bark_Lod1";
export const OAK_LEAF_PART = "Stages_Unique_CyTree01_Leaf_Lod1";
// The low domes the plants other than trees stand as, scaled to a tuft's height
export const PLANT_DOME_SCALE: [number, number, number] = [0.4, 0.3, 0.4];
// A plant prefab whose name holds this is a tree, drawn as the oak's impostor, and every other plant as a low dome
export const TREE_PREFAB_NAME_PART = "Tree";
// A tree's stump is named for its tree too, so a name holding this is a plant drawn as a dome rather than a tree
export const TREE_STUMP_PREFAB_NAME_PART = "TreeStump";
// How far from the eye a plant is drawn, past which it is culled whole, so its stand-in pops out there. Provisional
// Until the valley's fog settles it
export const PLANT_DRAW_DISTANCE = 120;
// The ramp every material shades through: a narrow step, a little past the grazing angle
export const WINDRISE_RAMP_OPTIONS: RampOptions = { resolution: 64, shade: 0, softness: 0.08, terminator: 0.52 };
// How far from the eye the sun's last cascade reaches: past the valley's rim, so the hills shadow what they face
export const SHADOW_MAX_FAR = 320;
// Windrise's afternoon grade: a touch of contrast and colour, cool shade and warm light, as the game's meadows read
export const WINDRISE_GRADE_OPTIONS: GradeOptions = {
  contrast: 1.06,
  highlightTint: [0.03, 0.015, -0.015],
  saturation: 1.12,
  shadowTint: [-0.01, 0, 0.04],
  size: 32,
};
// The reference screenshots' hour, three in the afternoon, which a load starts at
export const WINDRISE_START_MINUTES = 900;
// How far the sun's path leans south of overhead, in radians: its noon stands about sixty-four degrees high
export const SUN_TILT = 0.45;
// Windrise's grass: knee-high blades in a dense ring under the eye, and taller, sparser blades out to where the
// Ground's own green carries the field
export const GRASS_BLADE_HEIGHT = 0.5;
export const GRASS_BLADE_WIDTH = 0.08;
export const NEAR_GRASS_RING: GrassRing = {
  cellsPerSide: 256,
  fadeEnd: 38,
  fadeStart: 28,
  innerRadius: 0,
  scale: 1,
  spacing: 0.3,
};
export const MIDDLE_GRASS_RING: GrassRing = {
  cellsPerSide: 192,
  fadeEnd: 76,
  fadeStart: 56,
  innerRadius: 30,
  scale: 1.7,
  spacing: 0.8,
};
// Windrise's flowers, scattered on each finest tile above the water: kept this far apart, out of this many candidates a
// Tile, where the ground is at least this share grass, each between these heights in metres, in white, yellow and lilac
// As the palette sees them. Provisional: matched to the references by their density, sizes and colours' spread
export const FLOWER_SPACING = 2.5;
export const FLOWER_CANDIDATE_COUNT = 48;
export const FLOWER_MIN_GRASS = 0.9;
export const FLOWER_MIN_SIZE = 0.12;
export const FLOWER_MAX_SIZE = 0.2;
export const FLOWER_COLORS: readonly number[] = [0xf4f1e6, 0xf2d64b, 0xb8a6e8];
// How far either side of a point its slope is read across, in metres
export const SLOPE_REACH = 0.5;
