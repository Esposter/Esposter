import type { ResidentSpot } from "#src/models/world/ResidentSpot";

// A move waits until both spots are out of sight. An arrival or departure has only one spot to check.
export const computeShownResidentSpot = (
  shownSpot: ResidentSpot | undefined,
  targetSpot: ResidentSpot | undefined,
  checkIsInView: (spot: ResidentSpot) => boolean,
): ResidentSpot | undefined => {
  if (shownSpot === targetSpot) return shownSpot;
  if (shownSpot && checkIsInView(shownSpot)) return shownSpot;
  if (targetSpot && checkIsInView(targetSpot)) return shownSpot;
  return targetSpot;
};
