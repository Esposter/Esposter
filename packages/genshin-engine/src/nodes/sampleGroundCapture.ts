import type { GroundCapture } from "#src/models/vegetation/GroundCapture";
import type { Node } from "three/webgpu";

import { float, step, texture } from "three/tsl";

// The ground's colour and height at a point of the world, read from the capture, and whether the point stands inside
// The capture at all, since the capture covers only a square round the camera
export const sampleGroundCapture = (
  groundCapture: GroundCapture,
  ground: Node<"vec2">,
): { captured: Node<"vec4">; isInsideCapture: Node<"float"> } => {
  // The capture's camera looks straight down with the world's back at the top of its view, where a target's rows start
  const captureUV = ground.sub(groundCapture.center).div(groundCapture.size).add(0.5);
  const captured = texture(groundCapture.renderTarget.texture, captureUV).level(float(0));
  const isInsideCapture = step(0, captureUV.x)
    .mul(step(captureUV.x, 1))
    .mul(step(0, captureUV.y))
    .mul(step(captureUV.y, 1));
  return { captured, isInsideCapture };
};
