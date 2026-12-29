import type { PlacedLofts } from "#src/models/world/PlacedLofts";

import { getAbsoluteGameDataBaseUrl } from "#src/services/data/getAbsoluteGameDataBaseUrl";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { getRegionRecordKey } from "#src/services/world/getRegionRecordKey";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getHostedAssetUrl } from "hosted-assets";

// A region's lofts, read, checked and built in a worker of their own, since a city's hold the page for seconds. The
// Worker is ended once it answers, and what it read is freed with it. A region the lock holds no lofts for has none
export const readRegionLofts = async (
  createLoftsWorker: () => Worker,
  gameDataBaseUrl: string,
  regionId: string,
): Promise<PlacedLofts[] | undefined> => {
  const key = getRegionRecordKey(regionId, "lofts");
  if (!key) return undefined;
  // A worker reads a relative address against its own script's, so it is given a whole one
  const url = getHostedAssetUrl(getAbsoluteGameDataBaseUrl(gameDataBaseUrl), getGameDataRecord(key));
  const { promise, reject, resolve } = Promise.withResolvers<PlacedLofts[]>();
  const worker = createLoftsWorker();
  const fail = (reason: string) => {
    worker.terminate();
    reject(new InvalidOperationError(Operation.Read, url, reason));
  };
  worker.addEventListener("message", (event: MessageEvent<PlacedLofts[]>) => {
    worker.terminate();
    resolve(event.data);
  });
  worker.addEventListener("error", (event) => {
    fail(event.message);
  });
  worker.addEventListener("messageerror", () => {
    fail("its worker's answer could not be read");
  });
  worker.postMessage(url, []);
  return promise;
};
