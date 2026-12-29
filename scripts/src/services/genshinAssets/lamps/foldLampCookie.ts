import type { Vector } from "#src/models/shared/Vector";
import type { LampCone } from "genshin-engine";

import { toLuminance } from "#src/services/genshinParity/witness/toLuminance";
import { mapVector } from "#src/services/shared/mapVector";
import { MathUtils } from "three";

// How finely a cone is read from its middle to its rim, and the cones tried in place of it
const CONE_STEPS = 48;
const TRIAL_STEPS = 40;
// The widest a cone's half may be before its flat end runs away to no edge
const MAX_HALF_ANGLE = 1.5;
// What a cone thrown through a picture lights as a plain cone and a tint, since a lamp of ours holds no picture: the
// Cone whose own fade falls nearest the picture's light from its middle to its rim, and the colour that light has over
// It. `cookie` is the picture's colour for each step of that way
export const foldLampCookie = (
  { direction, innerCosine, outerCosine }: LampCone,
  cookie: readonly Vector[],
): { cone: LampCone; tint: Vector } => {
  const halfAngle = Math.acos(outerCosine);
  const rim = Math.tan(Math.min(halfAngle, MAX_HALF_ANGLE));
  const rings = Array.from({ length: CONE_STEPS }, (_ring, index) => {
    const angle = ((index + 0.5) / CONE_STEPS) * halfAngle;
    const cosine = Math.cos(angle);
    const share = MathUtils.clamp((cosine - outerCosine) / Math.max(innerCosine - outerCosine, Number.EPSILON), 0, 1);
    const step = Math.min(Math.floor((Math.tan(angle) / rim) * cookie.length), cookie.length - 1);
    const [red, green, blue] = cookie[step] ?? [0, 0, 0];
    const color: Vector = [red * share, green * share, blue * share];
    // A ring's share of the ground it lights grows with how far round it runs
    return { area: Math.sin(angle), color, cosine, light: toLuminance(...color) };
  });
  const trialCosines = Array.from({ length: TRIAL_STEPS + 1 }, (_trial, step) =>
    MathUtils.lerp(1, outerCosine, step / TRIAL_STEPS),
  );
  let nearest = { innerCosine, miss: Infinity, outerCosine, shares: rings.map(() => 0), squares: 0 };
  for (const [index, inner] of trialCosines.entries())
    for (const outer of trialCosines.slice(index + 1)) {
      const shares = rings.map(({ cosine }) => MathUtils.clamp((cosine - outer) / (inner - outer), 0, 1));
      const sum = (getValue: (ring: (typeof rings)[number], share: number) => number): number =>
        rings.reduce((total, ring, ringIndex) => total + ring.area * getValue(ring, shares[ringIndex] ?? 0), 0);
      const squares = sum((_ring, share) => share * share);
      if (squares === 0) continue;
      const strength = sum(({ light }, share) => share * light) / squares;
      const miss = sum(({ light }, share) => (strength * share - light) ** 2);
      if (miss < nearest.miss) nearest = { innerCosine: inner, miss, outerCosine: outer, shares, squares };
    }
  const tint = mapVector(
    (channel) =>
      rings.reduce((total, { area, color }, ring) => total + area * (nearest.shares[ring] ?? 0) * color[channel], 0) /
      Math.max(nearest.squares, Number.EPSILON),
  );
  return { cone: { direction, innerCosine: nearest.innerCosine, outerCosine: nearest.outerCosine }, tint };
};
