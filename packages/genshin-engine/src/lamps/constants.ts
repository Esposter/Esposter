import { LampTexel } from "#src/models/lamps/LampTexel";

// The cubes the lamps lighting a place are listed by, in metres
export const LAMP_CELL_SIZE = 32;
// How many numbers a row of the texture of the cubes' list holds
export const LAMP_CELL_TEXTURE_WIDTH = 2048;
// A lamp's light falls with the distance squared as a share of its reach squared, divided by one and `LAMP_FALLOFF`
// Times that share, and fades out from `LAMP_FADE_START` of it to its end: the falloff Unity gives a light.
// Provisional: the game reads its own from a table no file holds
export const LAMP_FADE_START = 0.64;
export const LAMP_FALLOFF = 25;
// How many steps a falloff is held in, from a lamp to its reach
export const LAMP_FALLOFF_WIDTH = 256;
// How a surface glints under a lamp: the square of its roughness squared, a stone's smoothness of 0.3, and the share of
// The light it sends straight back. Provisional: the game reads each surface's own smoothness from its texture
export const LAMP_GLINT_ROUGHNESS = 0.24;
export const LAMP_GLINT_SHARE = 0.04;
// The most a glint gathers the light, as the game's program holds it
export const LAMP_GLINT_LIMIT = 12;
// The most edges a lamp's light stops at, as the game gives one
export const LAMP_EDGE_COUNT = 4;
// A lamp's count of edges and the row of its falloff are held as one number, the row by this many
export const LAMP_ROW_STEP: number = LAMP_EDGE_COUNT + 1;
// How many lamps a row of the lamps' texture holds, so as many as several regions hold fit within a texture's height
export const LAMPS_PER_ROW = 256;
// How many texels a lamp's run of the lamps' texture holds
export const LAMP_TEXEL_COUNT: number = LampTexel.Edges + LAMP_EDGE_COUNT;
// How many texels a side of the square a lamp's shadow is held in, small enough for a row of a texture to hold a whole
// Square
export const LAMP_SHADOW_SIZE = 64;
// How much nearer than a place a thing must stand to shade it, as a share of the lamp's reach, as the game holds nearly
// Every lamp's
export const LAMP_SHADOW_BIAS = 0.005;
// The floats of a texel
export const LAMP_CHANNEL_COUNT = 4;
