// The least a height or a size is divided by, as the game's sky shader guards its own
export const LEAST_DIVISOR = 1e-4;
// The power the sun's visibility is raised to before it scales a stone face's facing, as the game's deferred pass
// Reads its toon ramp
export const STONE_SHADOW_EXPONENT = 0.2;
// The knots the stone's toon ramp is held at, evenly from its dark end to its lit end
export const STONE_RAMP_KNOT_COUNT = 16;
// The terms of the second order spherical harmonics the sky's light on the stone is held in
export const STONE_HARMONIC_COUNT = 9;
// The scene pass's output every stone writes one into and the rest of the scene none, which the haze reads to draw the
// Stone under colours of its own
export const STONE_MASK_OUTPUT = "stoneMask";
// How fast the stone's light that fades with height dims, a share a metre up from the scene's ground, fitted to stand
// In for the reflection pass's clustered probes stepping up the towers: over tens of metres, not off one surface
export const STONE_HEIGHT_FALLOFF = 0.05;
// The height in metres over the scene's ground the stone's light stops darkening at (`computeStoneDarkening`): past
// It the towers' crowns hold the light they reach there, which darkened on up stood them darker than the game's
export const STONE_DARKENING_TOP = 20;
// How far a wet surface darkens at full wetness, the share of its colour it keeps
export const WET_DARKENING = 0.35;
// The lobe the sun's glint on a wet surface is drawn with, and how strongly it shows at full wetness
export const WET_SHEEN_POWER = 32;
export const WET_SHEEN_STRENGTH = 0.25;
// The Gaussian blur sigmas, in texels, that a surface detail is split into octave bands by: each band is the energy of
// The difference between two neighbouring blurs, from the texel itself up to the coarsest sigma
export const SURFACE_DETAIL_BAND_SIGMAS: number[] = [1, 2, 4, 8];
// The texel frequencies the surface detail octaves are drawn at, a cycle per this many texels: one a factor of three
// Coarser than the next, which spreads the octaves across the bands and the variance so their responses are independent
export const SURFACE_OCTAVE_TEXEL_FREQUENCIES: number[] = [0.9, 0.3, 0.1, 0.033, 0.011];
// The statistics one unit amplitude of each octave's noise draws, as the detail's own statistics read them: the four
// Bands finest first, then the variance, per octave in `SURFACE_OCTAVE_TEXEL_FREQUENCIES`' order. Measured on slices of
// The noise volume cut as `createNoiseNode` reads it at each frequency, so the amplitudes solve against the energy the
// Render draws rather than a sinusoid's
export const SURFACE_OCTAVE_RESPONSES: number[][] = [
  [0.0532, 0.00186, 0.000403, 0.0000902, 0.0662],
  [0.0139, 0.00959, 0.00371, 0.000862, 0.0661],
  [0.000437, 0.0022, 0.0086, 0.00736, 0.0656],
  [0.00000968, 0.0000501, 0.0006, 0.00449, 0.0687],
  [0.000000331, 0.00000126, 0.0000115, 0.000134, 0.0569],
];
// The user data keys a mesh carries its own surface and fade under, which a material shared by many meshes reads as
// Each is drawn (`setObjectSurface`, `setObjectFade`)
export const OBJECT_SURFACE_KEY = "surface";
export const OBJECT_FADE_KEY = "fade";
// How wide a leaf card's pointed oval is at its middle, a share of the card's half-width (`createLeafShapeNode`), and
// So the share of its card the oval keeps: its half-width falls as one less the square of the height along the card,
// Which keeps two thirds of the width's share
export const LEAF_SHAPE_WIDTH = 0.8;
export const LEAF_SHAPE_KEPT_SHARE: number = (LEAF_SHAPE_WIDTH * 2) / 3;
// The attribute a vertex's own light is held in, for a material whose parts glow
export const GLOW_ATTRIBUTE = "glow";
// The attributes a crystal's own light is held in, and its rim's with the rim's power (`createShineNode`)
export const SHINE_ATTRIBUTE = "shine";
export const SHINE_RIM_ATTRIBUTE = "shineRim";
