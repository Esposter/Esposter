import type { LampCurve } from "#src/models/genshinAssets/lamps/LampCurve";
import type { LampKey } from "genshin-engine";

import { CurveWrapMode } from "#src/models/genshinAssets/scene/CurveWrapMode";
import { SerializedFieldKind } from "#src/models/genshinAssets/scene/SerializedFieldKind";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { thinLampKeys } from "#src/services/genshinAssets/lamps/thinLampKeys";
import { sampleSerializedCurve } from "#src/services/genshinAssets/scene/sampleSerializedCurve";

// The straight lines a curve is drawn as between each two of its keys, before those the eye cannot tell are dropped
const SPAN_STEPS = 8;
// A curve as the straight lines a lamp's strength follows, at the fewest keys that keep it, or none where the lamp
// Shines whole throughout. A slope out of a key or into the next that is infinite is a step
export const toLampKeys = ({ keys, span }: LampCurve): LampKey[] | undefined => {
  const curve = {
    keys,
    kind: SerializedFieldKind.Curve,
    offset: 0,
    postWrap: CurveWrapMode.Clamp,
    preWrap: CurveWrapMode.Clamp,
  };
  const toKey = (time: number, value: number): LampKey => ({
    at: roundFitted(time * span),
    strength: roundFitted(Math.max(value, 0), 3),
  });
  const lampKeys = keys.flatMap((key, index) => {
    const next = keys[index + 1];
    const start = toKey(key.time, key.value);
    if (!next) return [start];
    if (!Number.isFinite(key.outSlope) || !Number.isFinite(next.inSlope)) return [start, toKey(next.time, key.value)];
    return [
      start,
      ...Array.from({ length: SPAN_STEPS - 1 }, (_step, step) => {
        const time = key.time + ((next.time - key.time) * (step + 1)) / SPAN_STEPS;
        return toKey(time, sampleSerializedCurve(curve, time));
      }),
    ];
  });
  const thinnedKeys = thinLampKeys(lampKeys);
  const [first] = thinnedKeys;
  if (!first || thinnedKeys.some(({ strength }) => strength !== first.strength)) return thinnedKeys;
  // One key holds a strength that never moves
  return first.strength === 1 ? undefined : [first];
};
