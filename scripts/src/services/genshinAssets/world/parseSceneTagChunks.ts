import type { SceneTagChunks } from "#src/models/genshinAssets/world/SceneTagChunks";

import { createStreamingReader } from "#src/services/genshinAssets/world/createStreamingReader";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The bits of each mask in the order their fields are written. The chunk of a stream's cells alone has its last bit
const CellsBit = { Groups: 1, Id: 1 << 1, Kind: 1 << 2, Column: 1 << 3, Row: 1 << 4, Version: 1 << 7 } as const;
const GroupBit = { Id: 1, Cells: 1 << 1 } as const;
const CellBit = {
  Stream: 1,
  Group: 1 << 1,
  Level: 1 << 2,
  Id: 1 << 3,
  Corner: 1 << 4,
  Size: 1 << 5,
  Hashes: 1 << 6,
  SceneTags: 1 << 7,
} as const;
const SceneTagBit = { Id: 1, HeldHashes: 1 << 1, UnheldHashes: 1 << 2 } as const;
// What a stream sets aside for each scene tag, read from the one of its chunks that lists its cells, and nothing from
// Any other. A cell names the chunks that always stand in it by their hashes, and apart from them those of each tag. A
// Chunk that does not end where its bytes do is a layout this does not read, and throws
export const parseSceneTagChunks = (bytes: Buffer): SceneTagChunks[] => {
  const { getOffset, readByte, readList, readNumber, readVarint, readVector } = createStreamingReader(bytes);
  const mask = readByte();
  if (!(mask & CellsBit.Version)) return [];
  const readSceneTag = (): SceneTagChunks => {
    const tagMask = readByte();
    const tagId = tagMask & SceneTagBit.Id ? readNumber() : 0;
    const heldHashes = tagMask & SceneTagBit.HeldHashes ? readList(readVarint) : [];
    const unheldHashes = tagMask & SceneTagBit.UnheldHashes ? readList(readVarint) : [];
    return { heldHashes, tagId, unheldHashes };
  };
  const readCell = (): SceneTagChunks[] => {
    const cellMask = readByte();
    for (const bit of [CellBit.Stream, CellBit.Group, CellBit.Level, CellBit.Id]) if (cellMask & bit) readVarint();
    for (const bit of [CellBit.Corner, CellBit.Size]) if (cellMask & bit) readVector(0);
    if (cellMask & CellBit.Hashes) readList(readVarint);
    return cellMask & CellBit.SceneTags ? readList(readSceneTag) : [];
  };
  const readGroup = (): SceneTagChunks[] => {
    const groupMask = readByte();
    if (groupMask & GroupBit.Id) readVarint();
    return groupMask & GroupBit.Cells ? readList(readCell).flat() : [];
  };
  const sceneTags = mask & CellsBit.Groups ? readList(readGroup).flat() : [];
  for (const bit of [CellsBit.Id, CellsBit.Kind, CellsBit.Column, CellsBit.Row, CellsBit.Version])
    if (mask & bit) readVarint();
  if (getOffset() !== bytes.length)
    throw new InvalidOperationError(
      Operation.Read,
      "StreamGen",
      `a stream's cells end at byte ${getOffset()} of ${bytes.length}`,
    );
  return sceneTags;
};
