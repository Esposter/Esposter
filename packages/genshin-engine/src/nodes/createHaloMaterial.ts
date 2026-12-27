import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_DEPTH_FADE,
  HALO_EDGE_POWER,
  HALO_EDGE_SCALE,
  HALO_FACING_ATTRIBUTE,
  HALO_FALLOFF_POWER,
  HALO_FALLOFF_RADIUS,
  HALO_MIN_CLEARNESS,
  HALO_MIST_ATTRIBUTE,
  HALO_NEAR_FADE,
  HALO_RIGHT_ATTRIBUTE,
  HALO_UP_ATTRIBUTE,
} from "#src/atmosphere/constants";
import { createHazeNodes } from "#src/post/createHazeNodes";
import { AdditiveBlending, DoubleSide } from "three";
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

// The one material every halo is drawn in, as the game's glow shader computes it: its light falls off from the disc's
// Middle, and it fades where a surface stands close behind it, where the camera comes close, and, for one that does not
// Face the camera, as it is seen edge on. It adds light while the lamps are lit and writes no depth
export const createHaloMaterial = (
  { lampStrength }: Pick<LightUniforms, "lampStrength">,
  fogUniforms: FogUniforms,
): MeshBasicNodeMaterial => {
  const haloMaterial = new MeshBasicNodeMaterial({
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    transparent: true,
  });
  const corner = attribute<"vec2">(HALO_CORNER_ATTRIBUTE, "vec2");
  const isFacing = attribute<"float">(HALO_FACING_ATTRIBUTE, "float").greaterThan(0.5);
  const right = attribute<"vec3">(HALO_RIGHT_ATTRIBUTE, "vec3");
  const up = attribute<"vec3">(HALO_UP_ATTRIBUTE, "vec3");
  const facingOffset = cameraWorldMatrix.mul(vec4(corner.x.mul(right.x), corner.y.mul(up.y), 0, 0)).xyz;
  haloMaterial.positionNode = positionGeometry.add(
    isFacing.select(facingOffset, right.mul(corner.x).add(up.mul(corner.y))),
  );
  const falloff = exp(pow(corner.length().div(HALO_FALLOFF_RADIUS), HALO_FALLOFF_POWER).negate());
  const centre = varying(modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz);
  const nearFade = centre.distance(cameraPosition).sub(HALO_NEAR_FADE.start).div(HALO_NEAR_FADE.length).saturate();
  const eyeDirection = cameraPosition.sub(positionWorld).normalize();
  const edgeOn = float(1).sub(cross(right, up).normalize().dot(eyeDirection).abs());
  const edgeFade = isFacing.select(1, float(1).sub(pow(edgeOn, HALO_EDGE_POWER).mul(HALO_EDGE_SCALE).saturate()));
  const depthBehind = viewportDepthTexture(screenUV);
  const viewZBehind = perspectiveDepthToViewZ(depthBehind, cameraNear, cameraFar);
  const depthFade = positionView.z.sub(viewZBehind).div(HALO_DEPTH_FADE).saturate();
  // The disc's light is hazed on its own way to the eye, so a far one glows in the haze's colour. The frame's haze is
  // Laid over it again by what stands behind it, all but the sky, so it is brighter by as much as that will hide
  const haze = createHazeNodes(cameraPosition, positionWorld, fogUniforms);
  const pointBehind = cameraPosition.add(positionWorld.sub(cameraPosition).mul(viewZBehind.div(positionView.z)));
  const hazeBehind = createHazeNodes(cameraPosition, pointBehind, fogUniforms);
  const clearness = depthBehind.lessThan(1).select(float(1).sub(hazeBehind.opacityNode), 1).max(HALO_MIN_CLEARNESS);
  const color = attribute<"vec4">(HALO_COLOR_ATTRIBUTE, "vec4");
  const hazeShare = haze.opacityNode.max(attribute<"float">(HALO_MIST_ATTRIBUTE, "float"));
  haloMaterial.colorNode = mix(color.rgb, haze.colorNode, hazeShare).div(clearness);
  haloMaterial.opacityNode = color.a.mul(falloff).mul(nearFade).mul(edgeFade).mul(depthFade).mul(lampStrength);
  return haloMaterial;
};
