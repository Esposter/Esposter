import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { HaloGroup, RiverCoursePoint } from "genshin-engine";

// The region whose ground is the world's base, read whole and laid over by none of the others
export const WINDRISE_GROUND_REGION = "windrise";
// Provisional: how far from the player the world stands its chests, residents, gathering points and material sources,
// And how far the player goes before what is in reach is worked out again, in metres. The game sets out only what is
// Near the player too, and none of its tables gives the distance
export const STANDING_REACH = 160;
export const STANDING_RECHECK_DISTANCE = 32;
// The colour a rock is drawn in: its record carries none, so a neutral stone grey stands in until a rock's colour is
// Fitted
export const ROCK_STAND_IN_COLOR = "#8c8a84";
// The half width of the band either side of a region piece's outline across which its ground is blended into the base
// And its neighbours, one sample step of the fit's grid, the distance its gate reads its ground at
export const GROUND_BLEND_WIDTH = 6;
// The separators of a ground piece's key: a slash names the next level of the split under its area, and a dash joins
// The quarter indices a joined group names on its level
export const GROUND_KEY_SEPARATOR = "/";
export const GROUND_GROUP_SEPARATOR = "-";
// One halo of no size, whose drawing shows nothing
export const HALO_STAND_IN_GROUPS: readonly HaloGroup[] = [
  {
    halos: [
      {
        color: [0, 0, 0],
        depthFade: 0,
        edgeFade: 0,
        edgePower: 0,
        hazeShare: 0,
        nearFade: { length: 0, start: 0 },
        opacity: 0,
        position: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        scale: [0, 0, 0],
        sizeFade: { length: 0, start: 0 },
      },
    ],
    material: {},
  },
];
// A bank of one cloud of no size and no painting, whose drawing shows nothing
export const CLOUD_BANK_STAND_IN: NonNullable<LoadedRegion["cloudBank"]> = {
  aspect: 1,
  sprites: [{ lit: [], outline: [] }],
};
// A river of no width or length, whose drawing shows nothing
export const RIVER_STAND_IN_COURSE: readonly RiverCoursePoint[] = [
  { level: 0, width: 0, x: 0, z: 0 },
  { level: 0, width: 0, x: 0, z: 0 },
];
// A rock of one box of no size, whose drawing shows nothing
export const ROCK_STAND_IN_BOXES: RockLandmark["boxes"] = [[0, 0, 0, 0, 0, 0]];
