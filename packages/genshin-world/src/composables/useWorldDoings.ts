import type { PlacedDoing } from "#src/models/exploration/PlacedDoing";

import { ExplorationKind } from "#src/models/exploration/ExplorationKind";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// The doings the world places and the ids the save records of them as done, which the exploration of each area counts
export const useWorldDoings = () => {
  const worldTablesStore = useWorldTablesStore();
  const worldCampsStore = useWorldCampsStore();
  const { clearedCamps } = storeToRefs(worldCampsStore);
  const worldChestsStore = useWorldChestsStore();
  const { openedChestIds, worldChestPlaces } = storeToRefs(worldChestsStore);
  const worldStatuesStore = useWorldStatuesStore();
  const { foundOculusIds, oculusPlaces } = storeToRefs(worldStatuesStore);
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { puzzleSeelies, settledSeelieIds, solvedPuzzleIds } = storeToRefs(worldPuzzlesStore);
  // The doings the world places, each counted toward the area its point stands in: the chests, the Oculi, the puzzles'
  // Marks and Seelies at their courts, and the camps the save records as cleared
  const placedDoings = computed<PlacedDoing[]>(() => [
    ...worldChestPlaces.value.map(({ id, position }) => ({ id, kind: ExplorationKind.Chest, position })),
    ...oculusPlaces.value.map(({ id, position }) => ({ id, kind: ExplorationKind.Oculus, position })),
    ...[
      ...worldTablesStore.monumentPlaces.filter(({ monument }) => monument !== undefined),
      ...worldTablesStore.timeTrialPlaces,
    ].map(({ id, position }) => ({ id, kind: ExplorationKind.Puzzle, position })),
    ...puzzleSeelies.value.map(({ court, id }) => ({ id, kind: ExplorationKind.Puzzle, position: court })),
    ...clearedCamps.value.map(({ id, position }) => ({ id, kind: ExplorationKind.Camp, position })),
  ]);
  // The doings the save records as done, by id: the chests opened, the Oculi found, the puzzles and Seelies settled,
  // And the camps cleared
  const recordedDoingIds = computed<ReadonlySet<string>>(
    () =>
      new Set([
        ...openedChestIds.value,
        ...foundOculusIds.value,
        ...solvedPuzzleIds.value,
        ...settledSeelieIds.value,
        ...clearedCamps.value.map(({ id }) => id),
      ]),
  );
  return { placedDoings, recordedDoingIds };
};
