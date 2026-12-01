import type { Enemy } from "#src/models/enemy/Enemy";
import type { GroundPoint } from "genshin-engine";

import { takeOne } from "@esposter/shared";
import { computeGroundDistanceSquared } from "genshin-engine";

// How many enemies the draw takes this frame, at most its capacity, the nearest to the character first. They are
// Written into the first slots of the caller's `drawn`, with their distances in `distances`, and the slots past the
// Count are stale. Neither buffer is ever truncated, so a frame's draw allocates nothing. The map holds every camp of
// Every loaded region, so the nearest are kept in one pass, each inserted in order rather than sorting them all. While
// No character stands in the world there is no nearest, so the map's own order decides
export const selectDrawnEnemies = (
  enemies: Iterable<Enemy>,
  target: GroundPoint | undefined,
  capacity: number,
  drawn: Enemy[],
  distances: number[],
): number => {
  let count = 0;
  for (const enemy of enemies) {
    if (target === undefined) {
      if (count === capacity) break;
      drawn[count] = enemy;
      count += 1;
      continue;
    }
    const distance = computeGroundDistanceSquared(enemy.position, target);
    const isFull = count === capacity;
    // Once the draw is full, an enemy no nearer than its farthest kept is not drawn, and a nearer one takes its slot
    if (isFull && distance >= takeOne(distances, capacity - 1)) continue;
    const end = isFull ? capacity - 1 : count;
    let index = end;
    while (index > 0 && takeOne(distances, index - 1) > distance) index -= 1;
    // The slot at the end is written first so the buffers hold it, and the farther enemies move up one in place
    drawn[end] = enemy;
    distances[end] = distance;
    drawn.copyWithin(index + 1, index, end);
    distances.copyWithin(index + 1, index, end);
    drawn[index] = enemy;
    distances[index] = distance;
    if (!isFull) count += 1;
  }
  return count;
};
