import type { HaloMaterial } from "#src/models/atmosphere/HaloMaterial";
import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { Node } from "three/webgpu";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_EDGE_POWER,
  HALO_FADE_ATTRIBUTE,
  HALO_FALLOFF_POWER,
  HALO_FALLOFF_RADIUS,
  HALO_LIGHT_SCALE,
  HALO_MIN_CLEARNESS,
  HALO_MIN_FADE,
  HALO_RIGHT_ATTRIBUTE,
  HALO_SOFTNESS_ATTRIBUTE,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { createHazeNodes } from "#src/post/createHazeNodes";
import { AdditiveBlending, BackSide, FrontSide, NormalBlending } from "three";
import {
  attribute,
  cameraFar,
  cameraNear,
  cameraPosition,
  cameraWorldMatrix,
  cross,
  exp,
  float,
  mix,
  modelWorldMatrix,
  perspectiveDepthToViewZ,
  positionGeometry,
  positionView,
  positionWorld,
  pow,
  screenUV,
  varying,
  vec4,
  viewportDepthTexture,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";

// A fade no metres long is a step
const getFade = (metres: Node<"float">, start: Node<"float">, length: Node<"float">): Node<"float"> =>
  metres.sub(start).div(length.max(HALO_MIN_FADE)).saturate();
// The material the halos of one kind are drawn in, as the game's glow shader computes it: a disc's light falls off from
// Its middle, and it fades where a surface stands close behind it, by the camera's distance and as it is seen edge on,
// Each by the disc's own measure. A disc is lit while the lamps are, and writes no depth
export const createHaloMaterial = (
  { farFade, isCovering, isFacing }: HaloMaterial,
  { lampStrength }: Pick<LightUniforms, "lampStrength">,
  fogUniforms: FogUniforms,
): MeshBasicNodeMaterial => {
  const haloMaterial = new MeshBasicNodeMaterial({
    blending: isCovering ? NormalBlending : AdditiveBlending,
    depthWrite: false,
    // The game's disc looks the other way along its depth than the quad that stands in for it
    side: isFacing ? FrontSide : BackSide,
    transparent: true,
  });
  const corner = attribute<"vec2">(HALO_CORNER_ATTRIBUTE, "vec2");
  const right = attribute<"vec3">(HALO_RIGHT_ATTRIBUTE, "vec3");
  const up = attribute<"vec3">(HALO_UP_ATTRIBUTE, "vec3");
  const color = attribute<"vec4">(HALO_COLOR_ATTRIBUTE, "vec4");
  const fades = attribute<"vec4">(HALO_FADE_ATTRIBUTE, "vec4");
  const softness = attribute<"vec3">(HALO_SOFTNESS_ATTRIBUTE, "vec3");
  const distance = modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz.distance(cameraPosition);
  const size = getFade(distance, fades.z, fades.w);
  haloMaterial.positionNode = positionGeometry.add(
    (isFacing
      ? cameraWorldMatrix.mul(vec4(corner.x.mul(right.x), corner.y.mul(up.y), 0, 0)).xyz
      : right.mul(corner.x).add(up.mul(corner.y))
    ).mul(size),
  );
  const falloff = exp(pow(corner.length().div(HALO_FALLOFF_RADIUS), HALO_FALLOFF_POWER).negate());
  let distanceFade = getFade(distance, fades.x, fades.y);
  if (farFade)
    distanceFade = distanceFade.min(float(1).sub(getFade(distance, float(farFade.start), float(farFade.length))));
  const eyeDirection = cameraPosition.sub(positionWorld).normalize();
  const edgeOn = float(1).sub(cross(right, up).normalize().dot(eyeDirection).abs());
  const edgeFade = float(1).sub(pow(edgeOn, HALO_EDGE_POWER).mul(softness.y).saturate());
  const depthBehind = viewportDepthTexture(screenUV);
  const viewZBehind = perspectiveDepthToViewZ(depthBehind, cameraNear, cameraFar);
  const depthFade = getFade(positionView.z.sub(viewZBehind), float(0), softness.x);
  const fade = varying(distanceFade).mul(edgeFade).mul(depthFade);
  // The disc's light is hazed on its own way to the eye, so a far one glows in the haze's colour. The frame's haze is
  // Laid over it again by what stands behind it, all but the sky, so what that will add over a disc that covers it is
  // Taken out, and the disc is brighter by as much as it will hide
  const haze = createHazeNodes(cameraPosition, positionWorld, fogUniforms);
  const pointBehind = cameraPosition.add(positionWorld.sub(cameraPosition).mul(viewZBehind.div(positionView.z)));
  const hazeBehind = createHazeNodes(cameraPosition, pointBehind, fogUniforms);
  const hidden = depthBehind.lessThan(1).select(hazeBehind.opacityNode, 0);
  const hazedColor = mix(color.rgb.mul(HALO_LIGHT_SCALE), haze.colorNode, haze.opacityNode.mul(softness.z));
  const shownColor = isCovering ? hazedColor.sub(hazeBehind.colorNode.mul(hidden)).max(0) : hazedColor;
  haloMaterial.colorNode = shownColor.div(float(1).sub(hidden).max(HALO_MIN_CLEARNESS));
  haloMaterial.opacityNode = color.a.mul(falloff).mul(fade).saturate().mul(lampStrength);
  return haloMaterial;
};
