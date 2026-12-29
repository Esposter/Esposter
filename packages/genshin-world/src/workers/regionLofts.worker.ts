import type { PlacedLofts } from "#src/models/world/PlacedLofts";

import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { getResultAsync } from "@esposter/shared";

const getBuffers = ({ matrices, surface }: PlacedLofts): ArrayBufferLike[] =>
  [matrices, ...Object.values(surface).filter((values) => ArrayBuffer.isView(values))].map(({ buffer }) => buffer);
// Reads the lofts record at the address it is sent, checks it and builds each part's surface off the main thread, and
// Hands the surfaces' arrays back without a copy. One that fails is raised as the worker's own error, as one that fails
// To load is, so the page hears of either the same way
self.onmessage = (event: MessageEvent<string>) =>
  getResultAsync(async () => toPlacedLofts(loftsRecordSchema.parse(await readGameDataObject(event.data)))).match(
    (placedLofts) => {
      self.postMessage(placedLofts, { transfer: placedLofts.flatMap((lofts) => getBuffers(lofts)) });
    },
    (error) => {
      self.reportError(error);
    },
  );
