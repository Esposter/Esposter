import type { FollowCamera } from "#src/models/camera/FollowCamera";
import type { FollowCameraOptions } from "#src/models/camera/FollowCameraOptions";

import {
  FOLLOW_CAMERA_ARM_STEP,
  FOLLOW_CAMERA_CLEARANCE,
  FOLLOW_CAMERA_DISTANCE_PER_ZOOM_STEP,
  FOLLOW_CAMERA_EASE_OUT_SPEED,
  FOLLOW_CAMERA_FOV,
  FOLLOW_CAMERA_MAX_DISTANCE,
  FOLLOW_CAMERA_MAX_PITCH,
  FOLLOW_CAMERA_MIN_DISTANCE,
  FOLLOW_CAMERA_MIN_PITCH,
  FOLLOW_CAMERA_NEUTRAL_SENSITIVITY,
  FOLLOW_CAMERA_SLOPE_PITCH_SPEED,
} from "#src/camera/constants";
import { InputAction } from "#src/models/input/InputAction";
import { Euler, Vector3 } from "three";

// The pitch the look is held to, short of the game's limits either way
const clampPitch = (value: number): number =>
  Math.max(FOLLOW_CAMERA_MIN_PITCH, Math.min(FOLLOW_CAMERA_MAX_PITCH, value));
// A camera orbiting a pivot above a body, as the game's follows its character. The look turns it once a frame, clamped
// Short of straight up and down, and zooms it by the wheel within its range. The eye stands on the arm out from the
// Pivot, short of the first landmark a sphere cast along the arm touches and of the first point stepped along it under
// The ground or the water's surface: it is pulled in at once and eases back out once the way clears. With the slope
// Pitch on, a baseline settles each frame on the slope the ground rises or falls at along the eye's side, and the look
// Turns the pitch from it
export const createFollowCamera = ({
  camera,
  ground,
  landmarkCollider,
  settings,
}: FollowCameraOptions): FollowCamera => {
  const euler = new Euler().setFromQuaternion(camera.quaternion, "YXZ");
  const armDirection = new Vector3();
  let yaw = euler.y;
  // The camera the world hands over may look straight up, as its default pose does, so the follow camera starts level
  // As a reset does, its look clamped from there rather than from that pose. The pitch is the slope pitch's settled
  // Baseline with the player's look held on it as an offset, so the slope pitch never takes back what the look turned
  let pitch = 0;
  let slopeBaseline = 0;
  let lookOffset = 0;
  let distance = settings.defaultDistance;
  let armLength = distance;
  camera.fov = FOLLOW_CAMERA_FOV;
  camera.updateProjectionMatrix();
  // The pitch the baseline and the look make together, the look's offset held short of the limits so it never winds up
  // Past them
  const turn = (): void => {
    pitch = clampPitch(slopeBaseline + lookOffset);
    lookOffset = pitch - slopeBaseline;
    euler.set(pitch, yaw, 0, "YXZ");
    camera.quaternion.setFromEuler(euler);
  };
  turn();
  const returnToDefaultDistance = (): void => {
    distance = settings.defaultDistance;
  };
  const reset = (facing: number): void => {
    yaw = facing;
    slopeBaseline = 0;
    lookOffset = 0;
    returnToDefaultDistance();
    // The next follow checks the full arm at the new pivot, even if the old one was obstructed.
    armLength = distance;
    turn();
  };
  // How far the arm reaches out from the pivot before the ground or the water's surface stands within its clearance
  const computeGroundReach = (pivot: Vector3, reach: number): number => {
    let clearDistance = 0;
    while (clearDistance < reach) {
      let travelled = Math.min(clearDistance + FOLLOW_CAMERA_ARM_STEP, reach);
      // Recheck the old length before extending past it. If only the extension is blocked, the eye stays put.
      if (clearDistance < armLength && armLength < travelled) travelled = armLength;
      const x = pivot.x + armDirection.x * travelled;
      const z = pivot.z + armDirection.z * travelled;
      const floorHeight = Math.max(ground.getHeight(x, z), ground.getWaterLevel(x, z));
      if (pivot.y + armDirection.y * travelled < floorHeight + FOLLOW_CAMERA_CLEARANCE) break;
      clearDistance = travelled;
    }
    return clearDistance;
  };
  // The pitch that runs the arm parallel to the ground along the eye's side: the rise from under the pivot to the
  // Ground the arm reaches across its horizontal run, so the eye keeps its height above the slope
  const computeSlopeBaseline = (pivot: Vector3, frameSeconds: number): number => {
    if (!settings.slopePitch) return 0;

    const runX = Math.sin(yaw) * distance;
    const runZ = Math.cos(yaw) * distance;
    const rise = ground.getHeight(pivot.x + runX, pivot.z + runZ) - ground.getHeight(pivot.x, pivot.z);
    const target = -Math.atan2(rise, distance);
    const settle = 1 - Math.exp(-FOLLOW_CAMERA_SLOPE_PITCH_SPEED * frameSeconds);
    return slopeBaseline + (target - slopeBaseline) * settle;
  };
  return {
    follow: (pivot, origin, frameSeconds) => {
      const baseline = computeSlopeBaseline(pivot, frameSeconds);
      if (baseline !== slopeBaseline) {
        slopeBaseline = baseline;
        turn();
      }
      armDirection.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      const landmarkReach = landmarkCollider.castSphere(pivot, armDirection, distance, FOLLOW_CAMERA_CLEARANCE) ?? 0;
      // A landmark never pulls the eye in under the minimum distance, so it cannot collapse the arm onto the body. The
      // Ground or the water's surface under the arm wins over that minimum, so the eye stays above it, even at the
      // Pivot
      const reach = Math.max(FOLLOW_CAMERA_MIN_DISTANCE, landmarkReach);
      // Easing can put the eye between samples. Check the exact point it would occupy this frame.
      armLength = computeGroundReach(pivot, Math.min(reach, armLength + FOLLOW_CAMERA_EASE_OUT_SPEED * frameSeconds));
      camera.position.copy(pivot).addScaledVector(armDirection, armLength).sub(origin);
    },
    look: (input, facing) => {
      if (input.pressedActions.has(InputAction.ResetCamera)) {
        reset(facing);
        return;
      }
      yaw += input.lookYaw * (settings.horizontalSensitivity / FOLLOW_CAMERA_NEUTRAL_SENSITIVITY);
      lookOffset += input.lookPitch * (settings.verticalSensitivity / FOLLOW_CAMERA_NEUTRAL_SENSITIVITY);
      distance = Math.max(
        FOLLOW_CAMERA_MIN_DISTANCE,
        Math.min(FOLLOW_CAMERA_MAX_DISTANCE, distance + input.zoomSteps * FOLLOW_CAMERA_DISTANCE_PER_ZOOM_STEP),
      );
      turn();
    },
    reset,
    returnToDefaultDistance,
    get yaw() {
      return yaw;
    },
  };
};
