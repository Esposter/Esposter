import type { HeldMapPlace } from "#src/models/map/HeldMapPlace";

import { MathUtils } from "three";

// Where the player's arrow is drawn: at its own place while that is in view, and otherwise held where the line from the
// View's centre to it meets the view's edge, turned to point along that line, in degrees clockwise from up
export const computeHeldPlace = (
  { x, y }: { x: number; y: number },
  halfExtent: { x: number; y: number },
): HeldMapPlace | undefined => {
  const reach = Math.max(Math.abs(x) / halfExtent.x, Math.abs(y) / halfExtent.y);
  return reach > 1 ? { turn: MathUtils.radToDeg(Math.atan2(x, -y)), x: x / reach, y: y / reach } : undefined;
};
