import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";

import { readMondstadtExplorationAreas } from "#src/services/exploration/readMondstadtExplorationAreas";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { shallowRef } from "vue";

// The areas the map counts, read as the world opens: the slice is fetched by its key, and one that fails is logged and
// Left off, so the map shows no progress rather than a wrong one
export const useExplorationAreas = (gameDataBaseUrl: string) => {
  const explorationAreas = shallowRef<ExplorationArea[]>([]);
  getSynchronizedFunction(() =>
    getResultAsync(() => readMondstadtExplorationAreas(gameDataBaseUrl)).match(
      (areas) => {
        explorationAreas.value = areas;
      },
      (error) => {
        console.error(error);
      },
    ),
  )();
  return explorationAreas;
};
