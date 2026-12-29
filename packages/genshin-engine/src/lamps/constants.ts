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
// What a lamp's run of the lamps' texture holds, a texel each: its place and one over its reach squared, its light and
// How steeply its cone fades, the way it looks and where that fade starts, the share of it a surface's own colour
// Takes, how many edges stop it with the row of its falloff (`LAMP_ROW_STEP`), how strongly it glints and how far it
// Wraps, and its edges after them
export const LampTexel = { Place: 0, Light: 1, Direction: 2, Shape: 3, Edges: 4 } as const;
export const LAMP_TEXEL_COUNT: number = LampTexel.Edges + LAMP_EDGE_COUNT;
// The floats of a texel
export const LAMP_CHANNEL_COUNT = 4;
