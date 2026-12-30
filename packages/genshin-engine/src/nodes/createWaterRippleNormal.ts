import type { Node } from "three/webgpu";

import { createNoiseSlopeNode } from "#src/nodes/createNoiseSlopeNode";
import { time, vec2, vec3 } from "three/tsl";

const RIPPLE_SCALE = 0.08;
const RIPPLE_SPEED = 0.05;
const RIPPLE_SLOPE = 0.35;
// How much finer the second layer of ripples is than the first
const FINE_RIPPLE_SCALE = 1.9;
// The surface normal of the water's ripples at a point, its two layers of noise drifting apart, whose mean slope tilts
// It. The pattern is sampled at the flowed position the caller gives, so a flow carries it downstream and still water
// Samples in place
export const createWaterRippleNormal = (flowedPosition: Node<"vec2">): Node<"vec3"> => {
  const ripplePosition = flowedPosition.mul(RIPPLE_SCALE);
  const drift = time.mul(RIPPLE_SPEED);
  const coarseSlope = createNoiseSlopeNode(vec3(ripplePosition.add(vec2(drift, drift.mul(0.6))), 0), 3);
  const fineSlope = createNoiseSlopeNode(
    vec3(ripplePosition.mul(FINE_RIPPLE_SCALE).sub(vec2(drift.mul(0.8), drift)), 1),
    2,
  ).mul(FINE_RIPPLE_SCALE);
  const lean = coarseSlope.add(fineSlope).mul(-RIPPLE_SLOPE / 2);
  return vec3(lean.x, 1, lean.y).normalize();
};
