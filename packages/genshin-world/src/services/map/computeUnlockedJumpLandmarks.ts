import type { PlaceLandmark } from "#src/services/world/PlaceLandmark";

import { checkIsWeeklyBossEntryOpen } from "#src/services/bosses/checkIsWeeklyBossEntryOpen";
import { checkIsWeeklyBossEntrance } from "#src/services/map/checkIsWeeklyBossEntrance";

// The jump landmarks the player has unlocked, which the map, the minimap and the jump list offer as jump targets. A
// Domain entrance is one of them once unlocked, as a statue or a waypoint is. A weekly boss's Trounce Domain entrance
// Is unlocked by its introducing quests instead, so it needs no resonance, and stays locked until they are done
export const computeUnlockedJumpLandmarks = (
  jumpLandmarks: readonly PlaceLandmark[],
  unlockedLandmarkIds: ReadonlySet<string>,
  completedMainQuestIds: ReadonlySet<string>,
): PlaceLandmark[] =>
  jumpLandmarks.filter((landmark) =>
    checkIsWeeklyBossEntrance(landmark)
      ? checkIsWeeklyBossEntryOpen(landmark.entryId, completedMainQuestIds)
      : unlockedLandmarkIds.has(landmark.id),
  );
