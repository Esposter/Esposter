import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";

// A place on an area's ground beside the colour the game's own map paints it: its height over the water there, negative
// Under it, and its slope as metres risen a metre
export interface ReliefSample {
  color: RgbColor;
  height: number;
  slope: number;
}
