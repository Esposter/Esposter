import type { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";
import type { GradeId } from "#src/models/world/GradeId";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import type { RegionData } from "#src/models/world/RegionData";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";

// A region as it loads in reach: its authored data, with the hosted rocks and offerings appended to its landmarks, the
// Models its waypoints, statues and domains' doors are drawn as, the hosted palettes of the kits its buildings are
// Built by, the game's own grades its skies are shown through, and the painted clouds of the banks along its horizon,
// Where its sky draws any. Its lofts, halos and lamps are records of their own
export interface LoadedRegion extends RegionData {
  cloudBank?: LoginCloudsData[typeof LoginCloudBand.Middle];
  gradeLutMap: ReadonlyMap<GradeId, Uint8Array>;
  landmarkModelMap: ReadonlyMap<LandmarkModelId, LandmarkModel>;
  regionPalettes: Partial<RegionPaletteMap>;
}
