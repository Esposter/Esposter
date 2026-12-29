import type { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";
import type { GradeId } from "#src/models/world/GradeId";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { RegionData } from "#src/models/world/RegionData";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";
import type { HaloGroup, Lamp } from "genshin-engine";

// A region as it loads in reach: its authored data, with the hosted rocks and offerings appended to its landmarks, the
// Models its waypoints, statues and domains' doors are drawn as, the hosted palettes of the kits its buildings are
// Built by, the lofts of what the game places in it, where a fit of them is published, the soft light hung round its
// Lamps and the light they throw, the game's own grades its skies are shown through, and the painted clouds of the
// Banks along its horizon, where its sky draws any
export interface LoadedRegion extends RegionData {
  cloudBank?: LoginCloudsData[typeof LoginCloudBand.Middle];
  gradeLutMap: ReadonlyMap<GradeId, Uint8Array>;
  haloGroups: readonly HaloGroup[];
  lamps: readonly Lamp[];
  landmarkModelMap: ReadonlyMap<LandmarkModelId, LandmarkModel>;
  lofts?: readonly PlacedLofts[];
  regionPalettes: Partial<RegionPaletteMap>;
}
