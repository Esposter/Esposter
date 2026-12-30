import type { BuiltRegionRecords } from "#src/models/world/BuiltRegionRecords";
import type { RegionRecordRequest } from "#src/models/world/RegionRecordRequest";

import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { groundCutsSchema } from "#src/models/world/groundCutsSchema";
import { lampsRecordSchema } from "#src/models/world/LampsRecord";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { regionGroundPaintSchema } from "#src/models/world/RegionGroundPaint";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { packArrays } from "#src/services/world/packArrays";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { getResultAsync, InvalidOperationError, Operation } from "@esposter/shared";
import { createGroundCutsGrid } from "genshin-engine/worker";

// Each record checked and built into what the world draws it from
const RegionRecordBuilderMap: { [TName in BuiltRegionRecordName]: (record: unknown) => BuiltRegionRecords[TName] } = {
  [BuiltRegionRecordName.GroundCuts]: (record) => createGroundCutsGrid(groundCutsSchema.parse(record)),
  [BuiltRegionRecordName.GroundPaint]: (record) => regionGroundPaintSchema.parse(record),
  [BuiltRegionRecordName.Lamps]: (record) => lampsRecordSchema.parse(record).lamps,
  [BuiltRegionRecordName.Lofts]: (record) => toPlacedLofts(loftsRecordSchema.parse(record)),
};
// Reads the record it is sent off the main thread, and hands what it built of it back without a copy. One that fails is
// Raised as the worker's own error, as one that fails to load is, so the page hears of either the same way.
// A message crosses a runtime boundary, so a name the map does not hold itself is refused before anything is fetched
self.onmessage = (event: MessageEvent<RegionRecordRequest>) =>
  getResultAsync(async () => {
    const { name, url } = event.data;
    if (!Object.hasOwn(RegionRecordBuilderMap, name))
      throw new InvalidOperationError(Operation.Read, name, "is no region record the worker builds");

    return RegionRecordBuilderMap[name](await readGameDataObject(url));
  }).match(
    (builtRecord) => {
      self.postMessage(builtRecord, { transfer: [packArrays(builtRecord)] });
    },
    (error) => {
      self.reportError(error);
    },
  );
