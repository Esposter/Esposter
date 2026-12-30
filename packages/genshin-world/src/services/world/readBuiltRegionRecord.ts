import type { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import type { BuiltRegionRecords } from "#src/models/world/BuiltRegionRecords";
import type { RegionRecordRequest } from "#src/models/world/RegionRecordRequest";

import { getAbsoluteGameDataBaseUrl } from "#src/services/data/getAbsoluteGameDataBaseUrl";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { getRegionRecordKey } from "#src/services/world/getRegionRecordKey";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getHostedAssetUrl } from "hosted-assets";

// One of a region's largest records, read, checked and built in a worker of its own, since a city's would hold the
// Page. The worker is ended once it answers, and what it read is freed with it. A region the lock holds no such record
// For has none. The page unpacks what it is handed as the message's `data` is first read, and not before, so the
// Message itself is given back for its reader to open in its own time
export const readBuiltRegionRecord = async <TName extends BuiltRegionRecordName>(
  createRegionRecordWorker: () => Worker,
  gameDataBaseUrl: string,
  regionId: string,
  name: TName,
): Promise<MessageEvent<BuiltRegionRecords[TName]> | undefined> => {
  const key = getRegionRecordKey(regionId, name);
  if (!key) return undefined;
  // A worker reads a relative address against its own script's, so it is given a whole one
  const url = getHostedAssetUrl(getAbsoluteGameDataBaseUrl(gameDataBaseUrl), getGameDataRecord(key));
  const { promise, reject, resolve } = Promise.withResolvers<MessageEvent<BuiltRegionRecords[TName]>>();
  const worker = createRegionRecordWorker();
  const fail = (reason: string) => {
    worker.terminate();
    reject(new InvalidOperationError(Operation.Read, url, reason));
  };
  worker.addEventListener("message", (event: MessageEvent<BuiltRegionRecords[TName]>) => {
    worker.terminate();
    resolve(event);
  });
  worker.addEventListener("error", (event) => {
    fail(event.message);
  });
  worker.addEventListener("messageerror", () => {
    fail("its worker's answer could not be read");
  });
  const request: RegionRecordRequest = { name, url };
  worker.postMessage(request, []);
  return promise;
};
