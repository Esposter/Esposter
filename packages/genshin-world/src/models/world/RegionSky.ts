import type { RegionSkySettings } from "#src/models/world/RegionSkySettings";
import type { SkyKeyframe } from "genshin-engine";

// A region's sky: its day as keyframes in order of their minutes, what it holds at every hour, and the sky of each
// Subarea lit by one of its own, by the subarea's id
export interface RegionSky {
  keyframes: readonly SkyKeyframe[];
  settings: Readonly<RegionSkySettings>;
  subareaSkyMap?: Readonly<Partial<Record<string, RegionSky>>> | undefined;
}
