import { checkIsSameOrUnder } from "#src/services/fleet/checkIsSameOrUnder";
import { normalizePath } from "#src/services/fleet/normalizePath";

export const checkTouchesOverlap = (touches: readonly string[], otherTouches: readonly string[]): boolean => {
  const normalizedOtherTouches = otherTouches.map((otherTouch) => normalizePath(otherTouch));
  return touches.some((touch) => {
    const normalizedTouch = normalizePath(touch);
    return normalizedOtherTouches.some((otherTouch) => checkIsSameOrUnder(normalizedTouch, otherTouch));
  });
};
