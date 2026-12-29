import type { GradeId } from "#src/models/world/GradeId";
import type { RegionSkySettings } from "#src/models/world/RegionSkySettings";
import type { GradeOptions, SkyKeyframe } from "genshin-engine";

// A region's sky: its day as keyframes in order of their minutes, what it holds at every hour, and the sky of each
// Subarea lit by one of its own, by the subarea's id. The frame under it is shown through its grade, one of the game's
// Own or one of ours, and as it is where it names none
export interface RegionSky {
  grade?: GradeId | GradeOptions | undefined;
  keyframes: readonly SkyKeyframe[];
  settings: Readonly<RegionSkySettings>;
  subareaSkyMap?: Readonly<Partial<Record<string, RegionSky>>> | undefined;
}
