import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";
import { VO_INFO_MAP_NAME } from "#src/services/genshinAssets/world/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

const WORD = 4;
// A record's prefab id and five words this does not read, before its prefab's path hash
const PATH_HASH_OFFSET = 6 * WORD;
const RECORD_BYTES = 14 * WORD;
// The game's table of the prefabs drawn at one level of detail alone (`VOFinInfoMap`), read from its raw export as
// `parseLodInfoMap` reads the grouped ones': past the name and a count, a record a prefab, its world id, its 64-bit
// Path hash and its collider's. Records that do not end where the bytes do are a layout this does not read, and throw
export const parseVoInfoMap = (bytes: Buffer): Map<number, string> => {
  const countOffset = getMonoBehaviourFieldsOffset(bytes);
  const count = bytes.readUInt32LE(countOffset);
  const recordsOffset = countOffset + WORD;
  const end = recordsOffset + count * RECORD_BYTES;
  if (end !== bytes.length)
    throw new InvalidOperationError(
      Operation.Read,
      VO_INFO_MAP_NAME,
      `${count} records end at byte ${end} of ${bytes.length}`,
    );
  return new Map(
    Array.from({ length: count }, (_value, index) => {
      const offset = recordsOffset + index * RECORD_BYTES;
      return [bytes.readUInt32LE(offset), String(bytes.readBigUInt64LE(offset + PATH_HASH_OFFSET))] as const;
    }),
  );
};
