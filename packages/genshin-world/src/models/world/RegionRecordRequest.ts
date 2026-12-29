import type { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";

// What a region record's worker is asked for: which record, and the whole address it is read at
export interface RegionRecordRequest {
  name: BuiltRegionRecordName;
  url: string;
}
