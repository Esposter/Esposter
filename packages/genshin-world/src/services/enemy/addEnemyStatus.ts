import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";

// Gives an enemy a status, restarting its seconds if it already carries one of the same id, as the game refreshes it,
// While a status that strikes on its own schedule keeps the schedule it holds. A status that stacks adds its stacks to
// The one it holds, up to its maximum, rather than restarting it
export const addEnemyStatus = (enemy: Enemy, status: EnemyStatus): void => {
  const earlierStatus = enemy.statuses.find(({ id }) => id === status.id);
  // The enemy keeps its own copy, since stepping runs the seconds down in place on the copy it holds
  if (!earlierStatus) enemy.statuses.push({ ...status });
  else if (status.stacks === undefined) {
    const { nextTickSeconds } = earlierStatus;
    Object.assign(earlierStatus, status);
    if (nextTickSeconds !== undefined) earlierStatus.nextTickSeconds = nextTickSeconds;
  } else earlierStatus.stacks = Math.min(status.maxStacks ?? Infinity, (earlierStatus.stacks ?? 0) + status.stacks);
};
