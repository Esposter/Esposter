import type { BuiltRegionRecords } from "#src/models/world/BuiltRegionRecords";
import type { RegionRecordRequest } from "#src/models/world/RegionRecordRequest";

import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { groundCutsSchema } from "#src/models/world/groundCutsSchema";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { collectBuffers } from "#src/services/shared/collectBuffers";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { getResultAsync } from "@esposter/shared";
import { createGroundCutsGrid } from "genshin-engine/worker";

// Each record checked and built into what the world draws it from
const RegionRecordBuilderMap: { [TName in BuiltRegionRecordName]: (record: unknown) => BuiltRegionRecords[TName] } = {
  [BuiltRegionRecordName.GroundCuts]: (record) => createGroundCutsGrid(groundCutsSchema.parse(record)),
  [BuiltRegionRecordName.Lofts]: (record) => toPlacedLofts(loftsRecordSchema.parse(record)),
};
// Reads the record it is sent off the main thread, and hands what it built of it back without a copy. One that fails is
// Raised as the worker's own error, as one that fails to load is, so the page hears of either the same way
self.onmessage = (event: MessageEvent<RegionRecordRequest>) =>
  getResultAsync(async () => RegionRecordBuilderMap[event.data.name](await readGameDataObject(event.data.url))).match(
    (builtRecord) => {
      self.postMessage(builtRecord, { transfer: collectBuffers(builtRecord) });
    },
    (error) => {
      self.reportError(error);
    },
  );
