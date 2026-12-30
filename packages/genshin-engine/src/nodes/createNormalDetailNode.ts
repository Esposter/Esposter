import type { Node } from "three/webgpu";

import { createNoiseSlopeNode } from "#src/nodes/createNoiseSlopeNode";
import { cameraViewMatrix, normalWorld, positionWorld } from "three/tsl";

// A procedural normal detail: the engine's noise as a height a `wavelength` metres across, `amplitude` metres high,
// Whose slope over the surface leans the normal the material draws. The slope is scaled to metres by the frequency, and
// Only its part across the normal leans it. The leaned normal is in world space, taken to view space by the camera's
// View matrix alone, since the object's own transform is already in it, and a material's normal node reads view space,
// So the witness's normal target and the lighting both see the detail
export const createNormalDetailNode = (wavelength: number, amplitude: number): Node<"vec3"> => {
  const frequency = 1 / wavelength;
  const slope = createNoiseSlopeNode(positionWorld.mul(frequency)).mul(amplitude * frequency);
  const tangentSlope = slope.sub(normalWorld.mul(slope.dot(normalWorld)));
  return normalWorld.sub(tangentSlope).normalize().transformNormalByViewMatrix(cameraViewMatrix);
};
