import type { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { GroundCutsGrid, Lamp } from "genshin-engine";

// What a worker builds of each of a region's largest records, by the record's name
export interface BuiltRegionRecords extends Record<BuiltRegionRecordName, unknown> {
  [BuiltRegionRecordName.GroundCuts]: GroundCutsGrid;
  [BuiltRegionRecordName.GroundPaint]: RegionGroundPaint;
  [BuiltRegionRecordName.Lamps]: Lamp[];
  [BuiltRegionRecordName.Lofts]: PlacedLofts[];
}
