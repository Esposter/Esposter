import type { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";
import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { RegionData } from "#src/models/world/RegionData";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";

// A region as it loads in reach: its authored data, with the hosted rocks and offerings appended to its landmarks, the
// Hosted palettes of the kits its buildings are built by, the lofts of what the game places in it, where a fit of them
// Is published, and the painted clouds of the banks along its horizon, where its sky draws any
export interface LoadedRegion extends RegionData {
  cloudBank?: LoginCloudsData[typeof LoginCloudBand.Middle];
  lofts?: LoftsRecord;
  regionPalettes: Partial<RegionPaletteMap>;
}
