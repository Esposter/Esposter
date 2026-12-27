import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { Node } from "three/webgpu";

import { exp, float, max, mix, pow } from "three/tsl";

const MIN_RAY_CLIMB = 0.000001;
// The haze between the eye and a point, whose density falls off exponentially with height, integrated along the ray
// Past a start distance: the share of what stands at the point that it hides, the colour it hides it in,
// And how far that colour is the light it scatters. Low ground
// And the far world thicken toward the sky's colour, and the peaks rise out of it
export const createHazeNodes = (
  eye: Node<"vec3">,
  point: Node<"vec3">,
  {
    baseHeight,
    color,
    density,
    heightFalloff,
    maxOpacity,
    scatterColor,
    scatterDirection,
    scatterPower,
    scatterStrength,
    startDistance,
  }: FogUniforms,
): { colorNode: Node<"vec3">; opacityNode: Node<"float">; scatterNode: Node<"float"> } => {
  const ray = point.sub(eye);
  const rayLength = ray.length();
  const fogLength = max(rayLength.sub(startDistance), 0);
  const slope = ray.y.div(rayLength);
  // The haze begins where the ray passes the start distance, at the height the ray has reached by then
  const startHeight = eye.y.add(slope.mul(rayLength.min(startDistance)));
  const densityAtStart = density.mul(exp(startHeight.sub(baseHeight).mul(heightFalloff).negate()));
  // Along a ray that climbs through no falloff, level or through an even fog, the integral is that density times the
  // Length, which the general form divides by zero to reach
  const climb = slope.mul(heightFalloff);
  const isClimbing = climb.abs().greaterThan(MIN_RAY_CLIMB);
  const climbLength = float(1)
    .sub(exp(fogLength.mul(climb).negate()))
    .div(isClimbing.select(climb, 1));
  const opticalDepth = densityAtStart.mul(isClimbing.select(climbLength, fogLength));
  // Looking toward the sun, the haze is lit by the light it scatters, gathered round the sun by the power
  const scatterNode = pow(max(ray.normalize().dot(scatterDirection), 0), scatterPower)
    .mul(scatterStrength)
    .min(1);
  return {
    colorNode: mix(color, scatterColor, scatterNode),
    opacityNode: float(1).sub(exp(opticalDepth.negate())).mul(maxOpacity),
    scatterNode,
  };
};
