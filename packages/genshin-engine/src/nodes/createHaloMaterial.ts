import type { HaloMaterial } from "#src/models/atmosphere/HaloMaterial";
import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";

import {
  HALO_COLOR_ATTRIBUTE,
  HALO_CORNER_ATTRIBUTE,
  HALO_EDGE_POWER,
  HALO_EDGE_SCALE,
  HALO_FALLOFF_POWER,
  HALO_FALLOFF_RADIUS,
  HALO_MIN_CLEARNESS,
  HALO_MIST_ATTRIBUTE,
  HALO_MIST_FADE,
  HALO_RIGHT_ATTRIBUTE,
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

// The material the halos of one kind are drawn in, as the game's glow shader computes it: a disc's light falls off from
// Its middle, and it fades where a surface stands close behind it, by the camera's distance, and, for one that does not
// Face the camera, as it is seen edge on. Lit air fades besides as the camera enters it. A disc is lit while the lamps
// Are, and writes no depth
export const createHaloMaterial = (
  { depthFade, farFade, isCovering, isFacing, nearFade }: HaloMaterial,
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
  haloMaterial.positionNode = positionGeometry.add(
    isFacing
      ? cameraWorldMatrix.mul(vec4(corner.x.mul(right.x), corner.y.mul(up.y), 0, 0)).xyz
      : right.mul(corner.x).add(up.mul(corner.y)),
  );
  const falloff = exp(pow(corner.length().div(HALO_FALLOFF_RADIUS), HALO_FALLOFF_POWER).negate());
  const distance = varying(modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz).distance(cameraPosition);
  let fade = distance.sub(nearFade.start).div(nearFade.length).saturate();
  if (farFade) fade = fade.mul(float(1).sub(distance.sub(farFade.start).div(farFade.length).saturate()));
  if (!isFacing) {
    const eyeDirection = cameraPosition.sub(positionWorld).normalize();
    const edgeOn = float(1).sub(cross(right, up).normalize().dot(eyeDirection).abs());
    fade = fade.mul(float(1).sub(pow(edgeOn, HALO_EDGE_POWER).mul(HALO_EDGE_SCALE).saturate()));
  }
  const depthBehind = viewportDepthTexture(screenUV);
  const viewZBehind = perspectiveDepthToViewZ(depthBehind, cameraNear, cameraFar);
  fade = fade.mul(positionView.z.sub(viewZBehind).div(depthFade).saturate());
  const color = attribute<"vec4">(HALO_COLOR_ATTRIBUTE, "vec4");
  const mistRadius = attribute<"float">(HALO_MIST_ATTRIBUTE, "float");
  const isMist = mistRadius.greaterThan(0);
  fade = fade.mul(isMist.select(distance.sub(mistRadius).div(HALO_MIST_FADE).saturate(), 1));
  // The disc's light is hazed on its own way to the eye, so a far one glows in the haze's colour. The frame's haze is
  // Laid over it again by what stands behind it, all but the sky, so what that will add over a disc that covers it is
  // Taken out, and the disc is brighter by as much as it will hide
  const haze = createHazeNodes(cameraPosition, positionWorld, fogUniforms);
  const pointBehind = cameraPosition.add(positionWorld.sub(cameraPosition).mul(viewZBehind.div(positionView.z)));
  const hazeBehind = createHazeNodes(cameraPosition, pointBehind, fogUniforms);
  const hidden = depthBehind.lessThan(1).select(hazeBehind.opacityNode, 0);
  const hazedColor = mix(color.rgb, haze.colorNode, isMist.select(1, haze.opacityNode));
  const shownColor = isCovering ? hazedColor.sub(hazeBehind.colorNode.mul(hidden)).max(0) : hazedColor;
  haloMaterial.colorNode = shownColor.div(float(1).sub(hidden).max(HALO_MIN_CLEARNESS));
  haloMaterial.opacityNode = color.a.mul(falloff).mul(fade).mul(lampStrength);
  return haloMaterial;
};
