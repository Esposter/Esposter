import type { Vector } from "#src/models/shared/Vector";

import { mapVector } from "#src/services/shared/mapVector";
import { MathUtils } from "three";

// The vector a share of the way from one to another
export const mixVectors = (from: Readonly<Vector>, to: Readonly<Vector>, share: number): Vector =>
  mapVector((channel) => MathUtils.lerp(from[channel], to[channel], share));
