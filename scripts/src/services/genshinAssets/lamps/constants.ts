// The file beside a world's exports that holds its lit layers (`LampLayer`)
export const LAMP_LAYERS_FILE_NAME = "lampLayers.json";
// The layers whose lights are drawn: the game holds a dimmer copy of each for a low setting, and a festival's own. Its
// Best setting's is the one its pictures are taken at
export const LAMP_LAYER_REGEX = /^(?!.*Festival).*_(?:AllPlatform|PCMidAbove|PCPS)_/u;
// The scripts beside a light, by the path ID of each: the planes its light stops at, and its strength's curves
export const LAMP_EDGES_SCRIPT_ID = "-4154319585377528159";
export const LAMP_CURVES_SCRIPT_ID = "-5306273317913382856";
// The steps a cookie is read in from its middle to its rim
export const COOKIE_STEPS = 32;
// Where a cookie's texel holds its alpha
export const COOKIE_ALPHA_CHANNEL = 3;
