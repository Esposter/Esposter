import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";

// The few colours an area is drawn in on the map: its ground's by height over the water, from the sea's depths up to
// Its peaks, lowest first, and the colour of its cliffs
export interface ReliefRamp {
  cliffColor: RgbColor;
  stops: { color: RgbColor; height: number }[];
}
