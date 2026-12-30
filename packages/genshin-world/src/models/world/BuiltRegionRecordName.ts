import type { RegionRecordName } from "#src/models/world/RegionRecordName";

// The region records too large to be read on the page's own thread, which a worker reads and builds
export const BuiltRegionRecordName = {
  GroundCuts: "ground-cuts",
  GroundPaint: "ground-paint",
  Lamps: "lamps",
  Lofts: "lofts",
} as const satisfies Record<string, RegionRecordName>;
export type BuiltRegionRecordName = (typeof BuiltRegionRecordName)[keyof typeof BuiltRegionRecordName];
