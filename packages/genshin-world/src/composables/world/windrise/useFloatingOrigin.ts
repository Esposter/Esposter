import { ORIGIN_SHIFT_STEP, ORIGIN_SHIFT_THRESHOLD } from "#src/services/constants";
import { computeOriginShift } from "genshin-engine";
import { Group, Vector3 } from "three";
import { useSceneFrame } from "vue-threejs-headless";

// The floating origin: single-precision positions tremble far from the origin, so once the camera has gone a
// Kilometre out the world is moved back under it. The camera is pulled back by the shift, and the world's group, which
// Every placed thing is inside, is offset by the new origin within the same frame. The origin is the world coordinate
// The scene's origin stands on, which the terrain adds to the camera to know where it is, and is owned by the screen,
// Whose free camera reads it before the shift is made
export const useFloatingOrigin = (origin: Vector3) => {
  const worldGroup = new Group();
  const shift = new Vector3();

  useSceneFrame(({ camera: activeCamera }) => {
    if (!activeCamera || !computeOriginShift(activeCamera.position, ORIGIN_SHIFT_THRESHOLD, ORIGIN_SHIFT_STEP, shift))
      return;
    activeCamera.position.sub(shift);
    origin.add(shift);
    worldGroup.position.set(-origin.x, 0, -origin.z);
  });

  return worldGroup;
};
