import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";
import type { PlaceLandmark } from "#src/services/world/PlaceLandmark";

import { computeDoneWeight } from "#src/services/exploration/computeDoneWeight";
import { computeExplorationProgress } from "#src/services/exploration/computeExplorationProgress";
import { computeExploredDoingIds } from "#src/services/exploration/computeExploredDoingIds";

// A nation's exploration as the map shows it.
// Where the areas carry their reputation ratios, each area's share is its done weight over its total.
// That share is scaled to the area's ratio of the nation, and the sum is rounded down once at the end.
// Where every ratio is zero, the areas count as one area holding every doing over their summed totals.
// So the done weight rounds down the way an area's own share does.
export const computeNationExplorationPercentage = (
  areas: readonly ExplorationArea[],
  unlockedLandmarks: readonly PlaceLandmark[],
  recordedDoingIds: ReadonlySet<string>,
): number => {
  if (areas.every(({ reputationRatio }) => reputationRatio === 0))
    return computeExplorationProgress(
      { doings: areas.flatMap(({ doings }) => doings), total: areas.reduce((sum, { total }) => sum + total, 0) },
      new Set(areas.flatMap((area) => [...computeExploredDoingIds(area, unlockedLandmarks, recordedDoingIds)])),
    );
  const percentage = areas.reduce((sum, area) => {
    const doneWeight = computeDoneWeight(
      area.doings,
      computeExploredDoingIds(area, unlockedLandmarks, recordedDoingIds),
    );
    return sum + (area.reputationRatio * doneWeight * 100) / area.total;
  }, 0);
  // A ratio is a float, so a share that is whole in exact arithmetic can sum a little under it.
  // Rounding first keeps it whole.
  return Math.min(Math.floor(Math.round(percentage * 1e9) / 1e9), 100);
};
