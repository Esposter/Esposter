import type { Enemy } from "#src/models/enemy/Enemy";
import type { InstancedMesh } from "three";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { ENEMY_ATTACK_REACH, ENEMY_TELEGRAPH_LIFT } from "#src/services/enemy/constants";
import { takeOne } from "@esposter/shared";
import { Matrix4, Quaternion, Vector3 } from "three";

// A unit disc is drawn in the XY plane, so it is turned about X to lie flat, facing up
const flatRotation = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const matrix = new Matrix4();
const point = new Vector3();
const scale = new Vector3();
// Lays a disc of its attack's reach flat on the ground beneath each of the first enemies in its windup, and returns how
// Many it laid. The others get none, so the mesh draws only the windups in progress
export const writeTelegraphs = (
  mesh: InstancedMesh,
  enemies: readonly Pick<Enemy, "position" | "state">[],
  enemyCount: number,
  getGroundHeight: (x: number, z: number) => number,
): number => {
  let count = 0;
  for (let index = 0; index < enemyCount; index += 1) {
    const { position, state } = takeOne(enemies, index);
    if (state !== EnemyState.Windup) continue;
    point.set(position.x, getGroundHeight(position.x, position.z) + ENEMY_TELEGRAPH_LIFT, position.z);
    mesh.setMatrixAt(count, matrix.compose(point, flatRotation, scale.setScalar(ENEMY_ATTACK_REACH)));
    count += 1;
  }
  return count;
};
