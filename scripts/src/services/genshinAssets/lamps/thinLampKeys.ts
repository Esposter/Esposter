import type { LampKey } from "genshin-engine";

import { MathUtils } from "three";

// How far a dropped key may stand from the line between those kept either side of it, as a share of the lamp's strength
const TOLERANCE = 0.001;
// The fewest of a lamp's keys whose straight lines keep every other within `TOLERANCE`: the key furthest from the line
// Between the first and the last is kept and each side of it thinned the same way, until none stands out. Both ends are
// Always kept, since the strongest of the game's lamps shows at any strength over nought
export const thinLampKeys = (keys: readonly LampKey[]): LampKey[] => {
  const [first, last] = [keys[0], keys.at(-1)];
  if (!first || !last || keys.length < 2) return [...keys];
  const gaps = keys.map(({ at, strength }) => {
    const line =
      last.at === first.at ? first.strength : MathUtils.mapLinear(at, first.at, last.at, first.strength, last.strength);
    return Math.abs(strength - line);
  });
  const widestGap = Math.max(...gaps.slice(1, -1), 0);
  if (widestGap <= TOLERANCE) return [first, last];
  const widest = gaps.indexOf(widestGap, 1);
  return [...thinLampKeys(keys.slice(0, widest + 1)), ...thinLampKeys(keys.slice(widest)).slice(1)];
};
