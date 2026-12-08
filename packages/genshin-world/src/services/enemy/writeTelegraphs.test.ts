import { EnemyState } from "#src/models/enemy/EnemyState";
import { ENEMY_ATTACK_REACH } from "#src/services/enemy/constants";
import { writeTelegraphs } from "#src/services/enemy/writeTelegraphs";
import { BoxGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, Vector3 } from "three";
import { describe, expect, test } from "vitest";

const getGroundHeight = () => 0;

describe(writeTelegraphs, () => {
  test("an enemy in windup shows a telegraph of its reach", () => {
    expect.hasAssertions();

    const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 1);
    const count = writeTelegraphs(
      mesh,
      [{ position: { x: 3, y: 0, z: 4 }, state: EnemyState.Windup }],
      1,
      getGroundHeight,
    );
    const rim = new Vector3(1, 0, 0).applyMatrix4(mesh.getMatrixAt(0, new Matrix4()));

    expect(count).toBe(1);
    expect(Math.hypot(rim.x - 3, rim.z - 4)).toBeCloseTo(ENEMY_ATTACK_REACH);
  });

  test("an enemy not winding up shows no telegraph", () => {
    expect.hasAssertions();

    const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 1);
    const count = writeTelegraphs(
      mesh,
      [{ position: { x: 3, y: 0, z: 4 }, state: EnemyState.Idle }],
      1,
      getGroundHeight,
    );

    expect(count).toBe(0);
  });
});
