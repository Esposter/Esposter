import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { computeGroundDistance } from "genshin-engine";

// Every landmark whose mark overlaps the pressed one's, itself among them, nearest first: two marks overlap while their
// Places are nearer than a mark is wide
export const findOverlappingLandmarks = (
  pressedLandmark: JumpLandmark,
  landmarks: readonly JumpLandmark[],
  markRadius: number,
): JumpLandmark[] =>
  landmarks
    .map((landmark) => ({ distance: computeGroundDistance(landmark.position, pressedLandmark.position), landmark }))
    .filter(({ distance }) => distance < markRadius * 2)
    .toSorted((firstLandmark, secondLandmark) => firstLandmark.distance - secondLandmark.distance)
    .map(({ landmark }) => landmark);
