import { REFERENCE_SCRATCH_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { join } from "node:path";

// The official Teyvat Interactive Map's public API on HoYoLAB, whose main map is read in English.
// That makes its labels match the wiki's names.
// Its label tree and point list are kept as scratch, outside the repository with the other map files.
export const INTERACTIVE_MAP_API_URL = "https://sg-public-api-static.hoyolab.com/common/map_user/ys_obc/v1/map";
export const INTERACTIVE_MAP_ID = 2;
export const INTERACTIVE_MAP_APP_SN = "ys_obc";
export const INTERACTIVE_MAP_LANGUAGE = "en-us";
export const INTERACTIVE_MAP_DIRECTORY: string = join(REFERENCE_SCRATCH_DIRECTORY, "interactive-map");
export const INTERACTIVE_MAP_TREE_PATH: string = join(INTERACTIVE_MAP_DIRECTORY, "label-tree.json");
export const INTERACTIVE_MAP_POINTS_PATH: string = join(INTERACTIVE_MAP_DIRECTORY, "points.json");
export const INTERACTIVE_MAP_FIT_PATH: string = join(INTERACTIVE_MAP_DIRECTORY, "fit.json");
// The map's Viewpoint label, whose points the list gives with no name.
// Each point's info carries the text its contributors wrote on it, which names the viewpoint.
// So the infos are read one point at a time, a batch of them at once.
export const INTERACTIVE_MAP_VIEWPOINT_LABEL_ID = 85;
export const INTERACTIVE_MAP_VIEWPOINTS_PATH: string = join(INTERACTIVE_MAP_DIRECTORY, "viewpoints.json");
export const INTERACTIVE_MAP_INFO_BATCH_SIZE = 8;
// The map's labels of the two kinds a fit is solved on, the Statue of The Seven and the Teleport Waypoint, which the
// Scene's transport points place as well
export const INTERACTIVE_MAP_STATUE_LABEL_ID = 2;
export const INTERACTIVE_MAP_WAYPOINT_LABEL_ID = 3;
// The label of the Ley Line Blossoms, each ground point of which stands for one ley line outcrop's place
export const INTERACTIVE_MAP_OUTCROP_LABEL_ID = 572;
// The label of the Kresnik's Torches of Snezhnaya
export const INTERACTIVE_MAP_TORCH_LABEL_ID = 840;
// The label of the enemy marks, whose children are the family labels a camp's enemies are marked with
export const INTERACTIVE_MAP_ENEMY_CATEGORY_ID = 50;
// A fit's residual is the root-mean-square distance of its matched pairs, in game units. Over this bar the map is not
// The scene's and nothing is written: the points both place sit within about ten units of each other, so twenty is a
// Second map's distance, not a rounding one
export const INTERACTIVE_MAP_FIT_BAR = 20;
// The first pass of a match accepts a pair this far apart, and each pass after accepts the pairs within this many
// Residuals of the last fit, never closer than the bar
export const INTERACTIVE_MAP_MATCH_INITIAL_DISTANCE = 1500;
export const INTERACTIVE_MAP_MATCH_RESIDUAL_MULTIPLE = 3;
export const INTERACTIVE_MAP_MATCH_ITERATIONS = 60;
// A match starts at the map's own unit, one game unit to a coordinate: the fit solves the scale and reports how far it
// Moved from it, and the starts land in the right basin from there
export const INTERACTIVE_MAP_MATCH_START_SCALE = 1;
// The turns a match starts from, evenly spaced round the circle, each tried both as drawn and mirrored
export const INTERACTIVE_MAP_MATCH_TURNS = 16;
// The map's layer of the ground and above. Points on the layers under it stand on floors of their own, which no placed
// Kind is written for yet
export const GROUND_LAYER = 0;
