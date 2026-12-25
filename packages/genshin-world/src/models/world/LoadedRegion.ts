import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { RegionData } from "#src/models/world/RegionData";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";

// A region as it loads in reach: its authored data, with the hosted rocks and offerings appended to its landmarks, the
// Hosted palettes of the kits its buildings are built by, and the lofts of what the game places in it, where a fit of
// Them is published
export interface LoadedRegion extends RegionData {
  lofts?: LoftsRecord;
  regionPalettes: Partial<RegionPaletteMap>;
}
