import type { StreamingRecord } from "#src/models/genshinAssets/world/StreamingRecord";
import type { Vector } from "#src/models/shared/Vector";

import { createStreamingReader } from "#src/services/genshinAssets/world/createStreamingReader";

// A chunk's mask: its id, then its records, a count and that many. A chunk with any other bit (the stream's cells, its
// Trailer) is another structure, and places nothing
const CHUNK_ID_BIT = 1;
const CHUNK_RECORDS_BIT = 2;
const CHUNK_KNOWN_BITS = CHUNK_ID_BIT | CHUNK_RECORDS_BIT;
// A record's fields, each present where its bit of the record's leading mask is set and written in the bits' order;
// Bit 9 is a flag with no bytes. A mask with a bit past these ends its chunk, as no record of a placement carries one
const RecordBit = {
  Flags: 1,
  PathHash: 1 << 1,
  PrefabId: 1 << 2,
  Radius: 1 << 3,
  Position: 1 << 4,
  Rotation: 1 << 5,
  Scale: 1 << 6,
  Instance: 1 << 7,
  Parent: 1 << 8,
} as const;
const RECORD_MASK_LIMIT = 1 << 10;
// The records of one of a StreamGen blob's chunks (`splitStreamingChunks`). An absent position or rotation component is
// Zero, an absent scale component one. A record carrying no position is a layer's, and a malformed one ends its chunk
export const parseStreamingRecords = (bytes: Buffer): StreamingRecord[] => {
  const records: StreamingRecord[] = [];
  const { checkIsAtEnd, readFloat, readNumber, readVarint, readVector } = createStreamingReader(bytes);
  const chunkMask = readNumber();
  if (chunkMask & ~CHUNK_KNOWN_BITS || !(chunkMask & CHUNK_RECORDS_BIT)) return records;
  if (chunkMask & CHUNK_ID_BIT) readVarint();
  const count = readNumber();
  // The reader moves as each field is read, so a count past the chunk's end stops at it
  for (let record = 0; record < count && !checkIsAtEnd(); record++) {
    const mask = readNumber();
    if (mask >= RECORD_MASK_LIMIT) break;
    if (mask & RecordBit.Flags) readVarint();
    const pathHash = mask & RecordBit.PathHash ? String(readVarint()) : "";
    const prefabId = mask & RecordBit.PrefabId ? readNumber() : 0;
    const radius = mask & RecordBit.Radius ? readFloat() : 0;
    const position: undefined | Vector = mask & RecordBit.Position ? readVector(0) : [0, 0, 0];
    const rotation: undefined | Vector = mask & RecordBit.Rotation ? readVector(0) : [0, 0, 0];
    const scale: undefined | Vector = mask & RecordBit.Scale ? readVector(1) : [1, 1, 1];
    if (Number.isNaN(radius) || !position || !rotation || !scale) break;
    const instanceId = mask & RecordBit.Instance ? readNumber() : 0;
    if (mask & RecordBit.Parent) readVarint();
    records.push({
      isLayer: !(mask & RecordBit.Position),
      placement: { instanceId, pathHash, position, prefabId, radius, rotation, scale },
    });
  }
  return records;
};
