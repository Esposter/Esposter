import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";

// Provisional: the capital's halls in sRGB, the pale stone of Snezhnograd's palaces, until it is sampled from the
// Game's own building textures
export const SNEZHNAYA_HALL_COLOR = 0xd5dbe2;
// Provisional: each area's chill level until a source places the zones. An area not listed takes Cold, the regular snow
export const SNEZHNAYA_CHILL_LEVEL_MAP: Readonly<Record<string, ChillLevel>> = {
  "everfrozen-earth": ChillLevel.Cold,
  "fellfrost-peak": ChillLevel.Subzero,
  "flamefeather-valley": ChillLevel.Frigid,
  "volkodlak-tundra": ChillLevel.Frigid,
  "white-birch-snowgrave": ChillLevel.Cold,
};
// The factor a snowfall's fog and its snow thicken by at each level, at most doubling the regular snow's density so it
// Stays within its range
export const CHILL_LEVEL_MULTIPLIER_MAP: Readonly<Record<ChillLevel, number>> = {
  [ChillLevel.Cold]: 1,
  [ChillLevel.Frigid]: 1.5,
  [ChillLevel.Subzero]: 2,
};
// Tundra grass in metres and in the ground's shares: it grows where snow covers the ground and the grass beneath shows
// Through it, sparsely, so its spacing is wider than a flower's and its share of grass stays below a meadow's
export const TUNDRA_GRASS_CANDIDATE_COUNT = 24;
export const TUNDRA_GRASS_SPACING = 4;
export const TUNDRA_GRASS_MIN_SNOW = 0.5;
export const TUNDRA_GRASS_MIN_GRASS = 0.1;
export const TUNDRA_GRASS_MAX_GRASS = 0.4;
export const TUNDRA_GRASS_MIN_SIZE = 0.3;
export const TUNDRA_GRASS_MAX_SIZE = 0.5;
