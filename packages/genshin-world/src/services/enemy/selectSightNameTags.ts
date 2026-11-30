import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyKind } from "#src/models/enemy/EnemyKind";
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { SightNameTag } from "#src/models/sight/SightNameTag";
import type { Camera } from "three";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { checkIsInSightReach } from "#src/services/elementalSight/checkIsInSightReach";
import { ENEMY_CAPSULE_HEIGHT } from "#src/services/enemy/constants";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { Vector3 } from "three";

// The name tags the sight shows this frame: each living enemy within its reach that has a name and lies in the camera's
// View, projected to where it stands on the screen as percentages of its width and height. The map is read once in its
// Own order, and an enemy the sight does not reach is never looked up for its name
export const selectSightNameTags = (
  elementalSight: ElementalSight,
  enemyMap: ReadonlyMap<string, Enemy>,
  enemyKindMap: ReadonlyMap<number, EnemyKind>,
  nameText: Readonly<Record<string, string>> | undefined,
  camera: Camera,
  getGroundHeight: (x: number, z: number) => number,
  origin: Vector3,
): SightNameTag[] => {
  const point = new Vector3();
  const nameTags: SightNameTag[] = [];
  for (const [key, { enemyKindId, position, state }] of enemyMap) {
    if (state === EnemyState.Dead || !checkIsInSightReach(elementalSight, position)) continue;
    const name = nameText?.[getEnemyKind(enemyKindMap, enemyKindId).nameTextId] ?? "";
    if (!name) continue;
    point
      .set(position.x - origin.x, getGroundHeight(position.x, position.z) + ENEMY_CAPSULE_HEIGHT, position.z - origin.z)
      .project(camera);
    if (Math.abs(point.z) > 1) continue;
    nameTags.push({ key, left: ((point.x + 1) / 2) * 100, name, top: ((1 - point.y) / 2) * 100 });
  }
  return nameTags;
};
