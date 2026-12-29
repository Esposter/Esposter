import type { Vector } from "#src/models/shared/Vector";

import { mapVector } from "#src/services/shared/mapVector";
import { MathUtils } from "three";

// The vector a share of the way from one to another, a colour's alpha left out
export const mixVectors = (
  from: readonly [...Vector, number] | Readonly<Vector>,
  to: readonly [...Vector, number] | Readonly<Vector>,
  share: number,
): Vector => mapVector((channel) => MathUtils.lerp(from[channel], to[channel], share));
