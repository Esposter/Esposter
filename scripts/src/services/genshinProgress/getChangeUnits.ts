import type { GenshinChange } from "#src/models/genshinProgress/GenshinChange";
import type { GenshinUnit } from "#src/models/genshinProgress/GenshinUnit";

import { GenshinProgressKind } from "#src/models/genshinProgress/GenshinProgressKind";
import { GenshinUnitState } from "#src/models/genshinProgress/GenshinUnitState";
import { BLOCKER_SEPARATOR } from "#src/services/fleet/constants";
import { getTaskBlockers } from "#src/services/fleet/getTaskBlockers";
import { getNeedsState } from "#src/services/genshinProgress/getNeedsState";

// A change as units: each open task counts once in the phase its own task holds, waiting on the change's blocker or,
// Without one, on the blockers its waits markers name, in the state its needs and those blockers give. A change with no
// Open task counts once as done in the phase it holds
export const getChangeUnits = (
  { needs, phase, tasks, waiting }: GenshinChange,
  capabilities: readonly string[],
): GenshinUnit[] => {
  const openTasks = tasks.filter(({ isDone }) => !isDone);
  if (openTasks.length === 0)
    return [{ blocker: "", kind: GenshinProgressKind.Change, phase, state: GenshinUnitState.Done }];
  return openTasks.map((task) => {
    const blocker = waiting || getTaskBlockers(task).join(BLOCKER_SEPARATOR);
    return {
      blocker,
      kind: GenshinProgressKind.Change,
      phase: task.phase,
      state: getNeedsState(needs, blocker, capabilities),
    };
  });
};
