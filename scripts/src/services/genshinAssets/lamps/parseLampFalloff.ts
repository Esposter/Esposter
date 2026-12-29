import type { LampKey } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { thinLampKeys } from "#src/services/genshinAssets/lamps/thinLampKeys";
import { SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";
import { DataUtils } from "three";

const HALF_BYTES = 2;
// Between a texture's name and its pixels stand this many words, the last of them the pixels' length in bytes
const HEADER_WORDS = 20;
const KEY_DECIMALS = 4;
// The table a light fades by from the raw export of its texture, a row of half floats from the light itself to its
// Range by the square of the way there, as the fewest keys that keep it
export const parseLampFalloff = (bytes: Buffer): LampKey[] => {
  const nameEnd = SERIALIZED_WORD_BYTES + bytes.readInt32LE(0);
  const pixelsOffset =
    Math.ceil(nameEnd / SERIALIZED_WORD_BYTES) * SERIALIZED_WORD_BYTES + HEADER_WORDS * SERIALIZED_WORD_BYTES;
  const width = bytes.readInt32LE(pixelsOffset - SERIALIZED_WORD_BYTES) / HALF_BYTES;
  return thinLampKeys(
    Array.from({ length: width }, (_texel, texel) => ({
      at: roundFitted(texel / (width - 1), KEY_DECIMALS),
      strength: roundFitted(
        DataUtils.fromHalfFloat(bytes.readUInt16LE(pixelsOffset + texel * HALF_BYTES)),
        KEY_DECIMALS,
      ),
    })),
  );
};
