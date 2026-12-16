import type { SoundBankObject } from "#src/models/genshinAssets/music/SoundBankObject";
import type { SoundBankObjectType } from "#src/models/genshinAssets/music/SoundBankObjectType";

import { checkIsSoundBankObjectType } from "#src/services/genshinAssets/music/checkIsSoundBankObjectType";
import { readSoundBankChunks } from "#src/services/genshinAssets/music/readSoundBankChunks";

const HIERARCHY_CHUNK = "HIRC";
// A sound bank's objects of the kinds given: its chunks are a tag and a size each, and its hierarchy chunk a count of
// Objects, each a type byte, a size and an id, its fields after them
export const parseSoundBankObjects = (bank: Buffer, types: ReadonlySet<SoundBankObjectType>): SoundBankObject[] => {
  const objects: SoundBankObject[] = [];
  for (const { body, tag } of readSoundBankChunks(bank)) {
    if (tag !== HIERARCHY_CHUNK) continue;
    let objectOffset = body + 4;
    for (let index = 0; index < bank.readUInt32LE(body); index++) {
      const type = bank.readUInt8(objectOffset);
      const size = bank.readUInt32LE(objectOffset + 1);
      if (checkIsSoundBankObjectType(type) && types.has(type))
        objects.push({
          data: bank.subarray(objectOffset + 9, objectOffset + 5 + size),
          id: bank.readUInt32LE(objectOffset + 5),
          type,
        });
      objectOffset += 5 + size;
    }
  }
  return objects;
};
