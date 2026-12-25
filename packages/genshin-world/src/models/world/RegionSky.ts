import type { RegionSkySettings } from "#src/models/world/RegionSkySettings";
import type { SkyKeyframe } from "genshin-engine";

// A region's sky: its day as keyframes in order of their minutes, and what it holds at every hour
export interface RegionSky {
  keyframes: readonly SkyKeyframe[];
  settings: Readonly<RegionSkySettings>;
}
