import type { LampCurve } from "#src/models/genshinAssets/lamps/LampCurve";

import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";
import { createWordReader } from "#src/services/genshinAssets/world/createWordReader";
import { MINUTES_PER_DAY } from "genshin-engine";

// What follows a curve's keys: how it reads past either end, which each of these holds its end keys at, and the order
// Its turns are taken in, which a strength has none of
const CURVE_TAIL_WORDS = 3;
// The words between the two curves, a colour's among them
const UNREAD_WORDS = 13;
// The curves a light's own script turns its strength by: through the day, and by how far the eye stands from it. Each
// Holds its keys whether or not the light follows it, so one its own flag leaves off is not returned
export const parseLampCurves = (bytes: Buffer): { distances?: LampCurve; hours?: LampCurve } => {
  const { readFloat, readList, readNumber } = createWordReader(bytes, getMonoBehaviourFieldsOffset(bytes));
  const skipWords = (count: number) => {
    for (let word = 0; word < count; word++) readNumber();
  };
  const readKeys = (): LampCurve["keys"] => {
    const keys = readList(() => {
      const [time, value, inSlope, outSlope] = [readFloat(), readFloat(), readFloat(), readFloat()];
      return { inSlope, outSlope, time, value };
    });
    skipWords(CURVE_TAIL_WORDS);
    return keys;
  };
  // A number this does not read and the light's own strength again, then two more past the flag
  skipWords(2);
  const hasHours = readNumber() !== 0;
  skipWords(2);
  const hourKeys = readKeys();
  skipWords(UNREAD_WORDS);
  const hasDistances = readNumber() !== 0;
  const distanceKeys = readKeys();
  const reach = readFloat();
  return {
    ...(hasDistances && { distances: { keys: distanceKeys, span: reach } }),
    ...(hasHours && { hours: { keys: hourKeys, span: MINUTES_PER_DAY } }),
  };
};
