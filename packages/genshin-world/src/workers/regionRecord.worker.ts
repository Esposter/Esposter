import type { RegionRecordRequest } from "#src/models/world/RegionRecordRequest";

import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { groundCutsSchema } from "#src/models/world/groundCutsSchema";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { collectBuffers } from "#src/services/world/collectBuffers";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { exhaustiveGuard, getResultAsync } from "@esposter/shared";
import { createGroundCutsGrid } from "genshin-engine/worker";

// A message crosses a runtime boundary. Select a supported builder before fetching anything.
self.onmessage = (event: MessageEvent<RegionRecordRequest>) =>
  getResultAsync(async () => {
    const { name, url } = event.data;
    switch (name) {
      case BuiltRegionRecordName.GroundCuts:
        return createGroundCutsGrid(groundCutsSchema.parse(await readGameDataObject(url)));
      case BuiltRegionRecordName.Lofts:
        return toPlacedLofts(loftsRecordSchema.parse(await readGameDataObject(url)));
      default:
        return exhaustiveGuard(name);
    }
  }).match(
    (builtRecord) => {
      self.postMessage(builtRecord, { transfer: collectBuffers(builtRecord) });
    },
    (error) => {
      self.reportError(error);
    },
  );
