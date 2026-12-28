// The region whose ground is the world's base, read whole and laid over by none of the others
export const WINDRISE_GROUND_REGION = "windrise";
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
// The share of a lamp's light that what stands round it takes, as the palace's reference shows it over its walls and
// Great stair (ParityReferenceMap's zapolyarny-palace-location). Provisional: the windows' own light is not measured
export const LAMP_LIGHT_SHARE = 0.05;
