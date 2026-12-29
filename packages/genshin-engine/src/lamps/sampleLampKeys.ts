import type { LampKey } from "#src/models/lamps/LampKey";

import { MathUtils } from "three";

// A lamp's share of its strength by its keys: straight from the key before to the key after, the first's before them
// All and the last's past them. A lamp with no keys shines whole
export const sampleLampKeys = (keys: readonly LampKey[] | undefined, at: number): number => {
  if (!keys) return 1;
  const next = keys.findIndex((key) => key.at > at);
  const after = next === -1 ? keys.at(-1) : keys[next];
  const before = next > 0 ? keys[next - 1] : after;
  if (!before || !after) return 1;
  return MathUtils.mapLinear(
    MathUtils.clamp(at, before.at, after.at),
    before.at,
    after.at + Number(before === after),
    before.strength,
    after.strength,
  );
};
