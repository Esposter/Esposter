import type { GradeOptions } from "#src/models/post/GradeOptions";

// A plum ink rather than black, so an outline reads as drawn over the colour beside it
export const OUTLINE_COLOR = 0x2a2238;
// Texels along each side of a grade's cube. The game's own tables have twice as many, and one fitted to this many shows
// A colour a few bytes in 255 off the table's on average
export const GRADE_SIZE = 8;
// The grade that changes no colour
export const NEUTRAL_GRADE_OPTIONS: Readonly<GradeOptions> = Object.freeze({
  contrast: 1,
  highlightTint: Object.freeze([0, 0, 0]),
  saturation: 1,
  shadowTint: Object.freeze([0, 0, 0]),
} satisfies GradeOptions);
