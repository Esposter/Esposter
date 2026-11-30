// The part of an overlay entry the expansion reads: a cited entry names its file, and carries a value for each hit of a
// Run
export interface KitOverlayRangeEntry {
  file?: string;
  index?: number;
  value?: unknown;
}
