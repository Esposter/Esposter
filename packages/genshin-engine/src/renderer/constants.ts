import type { GameBloomStructure } from "#src/models/nodes/GameBloomStructure";
import type { ToneMapping } from "three";

import { NoToneMapping } from "three";

// The game's tone curve, which the post pipeline ends every frame on: each channel 1 - 2^(-exposure x), lifted a
// Ten-thousandth and raised to its contrast and a hundredth, at most 1, as the uber pass's program draws it behind
// _MHYBloomTonemapping (the login's Display.reference.ts). Its contrast is the post profile's 0.5, the one value of
// Its fields the recordings' shading measures near (`genshin:parity passes`' display), and its exposure the
// Profile's 1 beside it, which only scales the scene and so is carried by whatever light is solved under it. The
// Pipeline draws the curve itself, so the renderer maps nothing: a TresJS canvas sets its own tone mapping (ACES
// Filmic unless told) over the renderer's, so every canvas passes none
export const GENSHIN_TONE_MAPPING: ToneMapping = NoToneMapping;
export const GENSHIN_TONE_CONTRAST = 0.5;
export const GENSHIN_TONE_EXPOSURE = 1;
// The program's own constants: what it adds to the contrast and what it lifts each channel by before raising it
export const TONE_CONTRAST_OFFSET = 0.01;
export const TONE_CURVE_LIFT = 1e-4;
// The darkest scene colour the curve shows, black, a ten-thousandth or so under none: the lift lets a channel the
// Program's _WhiteBalanceMat takes a hair under none still show, darker than the curve's black at none, as a quarter of
// The night's pixels do in their red. Under it the program raises a negative and shows nothing
export const TONE_CURVE_FLOOR: number = -Math.log2(1 + TONE_CURVE_LIFT) / GENSHIN_TONE_EXPOSURE;
// The game's bloom, as the post profile's MHYBloom_Z holds it (the login's Display.reference.ts), each value read by
// Its field in the order the prefilter takes them: the threshold it takes off each channel of the scene colour, the
// Scaler what is left is multiplied by, and the weights its four levels are summed by. The profile's vector after the
// Weights is the levels' heights in pixels, the same on a frame of any size, so the glow covers the same share of it.
// The intensity the bloom is scaled by before it is added is the glow's own beside the night recordings' bright edges,
// About a quarter of the 0.75 the profile holds. The bloom's own reading (`genshin:parity passes`' display) is the
// Check on them
export const GENSHIN_BLOOM_THRESHOLD = 0.75;
export const GENSHIN_BLOOM_SCALER = 2.5;
export const GENSHIN_BLOOM_INTENSITY = 0.18;
export const GENSHIN_BLOOM_LEVELS: readonly { height: number; weight: number }[] = [
  { height: 192, weight: 0.3 },
  { height: 85, weight: 0.3 },
  { height: 50, weight: 0.26 },
  { height: 20, weight: 0.15 },
];
// Each level's blur takes four taps, two a side, at these distances in texels, as the bloom's program reads them
export const BLOOM_BLUR_TEXELS: readonly number[] = [0.25, 0.96];
// The game's rotated blur, one pass of four taps at these offsets in the level's texels (`00006`)
export const BLOOM_ROTATED_TAPS: readonly (readonly [number, number])[] = [
  [0.96, 0.25],
  [0.25, -0.96],
  [-0.96, -0.25],
  [-0.25, 0.96],
];
// The bloom's structure the engine draws: a one-tap prefilter, taps half a texel out, and the separable pair applied
// Once
export const GENSHIN_BLOOM_STRUCTURE: GameBloomStructure = {
  blurForm: "separable",
  blurPasses: 1,
  prefilter: "oneTap",
  tapOffset: 0.5,
};
// Beyond this many passes the renderer keeps drawing and the next timing read reports overflow.
export const MAX_TIMED_PASSES = 1024;
