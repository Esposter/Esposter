import { computeWeaponModelPose } from "#src/services/weapon/computeWeaponModelPose";
import {
  WEAPON_MODEL_CAMERA_DISTANCE,
  WEAPON_MODEL_CAMERA_FOV,
  WEAPON_MODEL_LENGTH_SHARE,
} from "#src/services/weapon/constants";
import { Box3, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(computeWeaponModelPose, () => {
  test("a weapon of any length spans the game's share of the frame", () => {
    expect.hasAssertions();

    const box = new Box3(new Vector3(-0.1, 0, -1), new Vector3(0.1, 0, 1));
    const { offset, position, scale } = computeWeaponModelPose(box, WEAPON_MODEL_LENGTH_SHARE);
    const camera = new PerspectiveCamera(WEAPON_MODEL_CAMERA_FOV, 1);
    camera.position.z = WEAPON_MODEL_CAMERA_DISTANCE;
    camera.updateMatrixWorld();
    // The box's two ends, stood upright in the plane the weapon hangs in
    const [bottom = 0, top = 0] = [box.min.z, box.max.z].map(
      (end) => new Vector3(0, position[1] + (end + offset[2]) * scale, 0).project(camera).y,
    );

    expect((top - bottom) / 2).toBeCloseTo(WEAPON_MODEL_LENGTH_SHARE);
  });
});
