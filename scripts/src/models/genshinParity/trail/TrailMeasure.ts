// A strike's trail as the frames of its region read it: its width in pixels, its mean colour, the first and last frame
// It draws, the seconds those frames are shown at, and the seconds from its peak to its fade, absent when it never
// Fades
export interface TrailMeasure {
  colour: [number, number, number];
  fadeSeconds?: number | undefined;
  frames: [number, number];
  seconds: [number, number];
  width: number;
}
