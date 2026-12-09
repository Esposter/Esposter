import type { PerspectiveCamera } from "three/webgpu";

// A camera takes the canvas's aspect. Callers pass a box with an area, since a zero-height box has no aspect
export const setCameraAspect = (
  camera: PerspectiveCamera,
  { height, width }: { height: number; width: number },
): void => {
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
};
