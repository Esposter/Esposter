import type { ModulePart } from "#src/models/genshinAssets/world/ModulePart";
import type { Vector } from "#src/models/shared/Vector";

import { InvalidOperationError, Operation } from "@esposter/shared";

const WORD = 4;
// A part's bounds, a centre and an extent, which this does not read
const BOUNDS_BYTES = 6 * WORD;
// A level's materials are three words each, then five words of how it is drawn
const MATERIAL_BYTES = 3 * WORD;
const LEVEL_TAIL_BYTES = 5 * WORD;
// After the parts, the group's bounds, a hash and a flag
const TAIL_BYTES = BOUNDS_BYTES + 2 * WORD;
// A module group is a building the game assembles as it runs, its asset read from its raw export: its name, a word and
// A count, then that many parts. A part is its turn, its place and its scale in the group, its bounds, the world id of
// The prefab it is, its number and its levels of detail. The last part has no id: it is the whole group merged into one
// Mesh, drawn far off, and is left out. Parts that do not end where the bytes do are a layout this does not read, and
// Throw
export const parseModuleGroup = (bytes: Buffer): ModulePart[] => {
  let cursor = 0;
  const readWord = (): number => {
    const word = bytes.readUInt32LE(cursor);
    cursor += WORD;
    return word;
  };
  const readFloat = (): number => {
    const value = bytes.readFloatLE(cursor);
    cursor += WORD;
    return value;
  };
  const readVector = (): Vector => [readFloat(), readFloat(), readFloat()];
  const nameLength = readWord();
  const name = bytes.toString("utf8", cursor, cursor + nameLength);
  cursor += Math.ceil(nameLength / WORD) * WORD;
  cursor += WORD;
  const parts = Array.from({ length: readWord() }, () => {
    const rotation: ModulePart["place"]["rotation"] = [readFloat(), readFloat(), readFloat(), readFloat()];
    const place = { position: readVector(), rotation, scale: readVector() };
    cursor += BOUNDS_BYTES;
    const prefabId = readWord();
    cursor += WORD;
    const levelCount = readWord();
    for (let level = 0; level < levelCount; level++) {
      const materialCount = readWord();
      cursor += materialCount * MATERIAL_BYTES + LEVEL_TAIL_BYTES;
    }
    return { place, prefabId };
  });
  cursor += TAIL_BYTES;
  if (cursor !== bytes.length)
    throw new InvalidOperationError(
      Operation.Read,
      name,
      `${parts.length} parts end at byte ${cursor} of ${bytes.length}`,
    );
  return parts.filter(({ prefabId }) => prefabId > 0);
};
