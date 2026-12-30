import type { NoiseCellSample } from "#src/models/noise/NoiseCellSample";
import type { NoiseGradient } from "#src/models/noise/NoiseGradient";
import type { NoiseRowSide } from "#src/models/noise/NoiseRowSide";

import { MathUtils } from "three";

export const blendRowSide = (
  [nearLow, farLow, nearHigh, farHigh]: [NoiseGradient, NoiseGradient, NoiseGradient, NoiseGradient],
  y: NoiseCellSample,
  z: NoiseCellSample,
): NoiseRowSide => {
  const blend = (low: number, far: number, high: number, farthest: number): number =>
    MathUtils.lerp(MathUtils.lerp(low, far, y.fade), MathUtils.lerp(high, farthest, y.fade), z.fade);
  const nearLowRamp = nearLow[1] * y.fraction + nearLow[2] * z.fraction;
  const farLowRamp = farLow[1] * (y.fraction - 1) + farLow[2] * z.fraction;
  const nearHighRamp = nearHigh[1] * y.fraction + nearHigh[2] * (z.fraction - 1);
  const farHighRamp = farHigh[1] * (y.fraction - 1) + farHigh[2] * (z.fraction - 1);
  return {
    base: blend(nearLowRamp, farLowRamp, nearHighRamp, farHighRamp),
    baseY:
      blend(nearLow[1], farLow[1], nearHigh[1], farHigh[1]) +
      MathUtils.lerp(farLowRamp - nearLowRamp, farHighRamp - nearHighRamp, z.fade) * y.slope,
    baseZ:
      blend(nearLow[2], farLow[2], nearHigh[2], farHigh[2]) +
      MathUtils.lerp(nearHighRamp - nearLowRamp, farHighRamp - farLowRamp, y.fade) * z.slope,
    lean: blend(nearLow[0], farLow[0], nearHigh[0], farHigh[0]),
    leanY: MathUtils.lerp(farLow[0] - nearLow[0], farHigh[0] - nearHigh[0], z.fade) * y.slope,
    leanZ: MathUtils.lerp(nearHigh[0] - nearLow[0], farHigh[0] - farLow[0], y.fade) * z.slope,
  };
};
