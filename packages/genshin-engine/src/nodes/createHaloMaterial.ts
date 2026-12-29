import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { Node } from "three/webgpu";

import {
  HALO_FALLOFF_POWER,
  HALO_FALLOFF_RADIUS,
  HALO_LIGHT_SCALE,
  HALO_MIN_CLEARNESS,
  HALO_MIN_FADE,
} from "#src/atmosphere/constants";
import { HaloAttribute } from "#src/models/atmosphere/HaloAttribute";
import { createBeamLightNode } from "#src/nodes/createBeamLightNode";
import { createFalloffNode } from "#src/nodes/createFalloffNode";
import { createHazeNodes } from "#src/post/createHazeNodes";
import { CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor } from "three";
import {
  attribute,
  cameraFar,
  cameraNear,
  cameraPosition,
  cameraWorldMatrix,
  cross,
  float,
  frontFacing,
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
// The one material halos of every kind are drawn in, as the game's glow shader and its ray's compute them: a disc's
// Light falls off from its middle and a ray's runs along it, and each fades where a surface stands close behind it, by
// The camera's distance and as it is seen edge on, by its own measures. A halo is lit while the lamps are, and writes
// No depth. Its light is laid already multiplied by how strongly it shows, so one that covers what is behind it and one
// That only adds to it are blended alike, the second covering nothing
export const createHaloMaterial = (
  { lampStrength }: Pick<LightUniforms, "lampStrength">,
  fogUniforms: FogUniforms,
): MeshBasicNodeMaterial => {
  const haloMaterial = new MeshBasicNodeMaterial({
    blendDst: OneMinusSrcAlphaFactor,
    blending: CustomBlending,
    blendSrc: OneFactor,
    depthWrite: false,
    forceSinglePass: true,
    side: DoubleSide,
    transparent: true,
  });
  const corner = attribute<"vec2">(HaloAttribute.Corner, "vec2");
  const right = attribute<"vec3">(HaloAttribute.Right, "vec3");
  const up = attribute<"vec3">(HaloAttribute.Up, "vec3");
  const beam = attribute<"vec4">(HaloAttribute.Beam, "vec4");
  const color = attribute<"vec4">(HaloAttribute.Color, "vec4");
  const farFade = attribute<"vec2">(HaloAttribute.FarFade, "vec2");
  const fades = attribute<"vec4">(HaloAttribute.Fade, "vec4");
  const kind = attribute<"vec3">(HaloAttribute.Kind, "vec3");
  const softness = attribute<"vec4">(HaloAttribute.Softness, "vec4");
  const isBeam = kind.x.greaterThan(0.5);
  const isCovering = kind.y.greaterThan(0.5);
  const isFacing = kind.z.greaterThan(0.5);
  const distance = varying(modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz.distance(cameraPosition));
  const size = getFade(distance, fades.z, fades.w);
  haloMaterial.positionNode = positionGeometry.add(
    isFacing
      .select(
        cameraWorldMatrix.mul(vec4(corner.x.mul(right.x), corner.y.mul(up.y), 0, 0)).xyz,
        right.mul(corner.x).add(up.mul(corner.y)),
      )
      .mul(size),
  );
  const light = isBeam.select(
    createBeamLightNode(
      {
        baseLight: beam.x,
        rampOffset: beam.y,
        rampScale: beam.z,
        streakLight: beam.w,
        streakScale: attribute<"float">(HaloAttribute.StreakScale, "float"),
      },
      corner,
    ),
    createFalloffNode(corner.length(), HALO_FALLOFF_RADIUS, HALO_FALLOFF_POWER),
  );
  // The camera nears a disc as a whole, and a long ray point by point
  const nearFade = getFade(isBeam.select(positionWorld.distance(cameraPosition), distance), fades.x, fades.y);
  const distanceFade = nearFade.min(float(1).sub(getFade(distance, farFade.x, farFade.y)));
  const eyeDirection = cameraPosition.sub(positionWorld).normalize();
  const edgeOn = float(1).sub(varying(cross(right, up)).normalize().dot(eyeDirection).abs());
  const edgeFade = float(1).sub(pow(edgeOn, softness.w).mul(softness.y).saturate());
  const depthBehind = viewportDepthTexture(screenUV);
  const viewZBehind = perspectiveDepthToViewZ(depthBehind, cameraNear, cameraFar);
  const depthFade = getFade(positionView.z.sub(viewZBehind), float(0), softness.x);
  // The game's disc looks the other way along its depth than the quad that stands in for it, so one that stands as it
  // Is placed shows on its back alone. One that turns to the camera has no back to show, and a ray is seen from every
  // Side
  const isTurnedAway = frontFacing.and(isBeam.or(isFacing).not());
  const fade = isTurnedAway.select(0, distanceFade.mul(edgeFade).mul(depthFade));
  // The disc's light is hazed on its own way to the eye, so a far one glows in the haze's colour. The frame's haze is
  // Laid over it again by what stands behind it, all but the sky, so what that will add over a disc that covers it is
  // Taken out, and the disc is brighter by as much as it will hide
  const haze = createHazeNodes(cameraPosition, positionWorld, fogUniforms);
  const pointBehind = cameraPosition.add(positionWorld.sub(cameraPosition).mul(viewZBehind.div(positionView.z)));
  const hazeBehind = createHazeNodes(cameraPosition, pointBehind, fogUniforms);
  const hidden = depthBehind.lessThan(1).select(hazeBehind.opacityNode, 0);
  const hazedColor = mix(color.rgb.mul(HALO_LIGHT_SCALE), haze.colorNode, haze.opacityNode.mul(softness.z));
  const shownColor = isCovering.select(hazedColor.sub(hazeBehind.colorNode.mul(hidden)).max(0), hazedColor);
  const opacity = color.a.mul(light).mul(fade).saturate().mul(lampStrength);
  haloMaterial.colorNode = shownColor.div(float(1).sub(hidden).max(HALO_MIN_CLEARNESS)).mul(opacity);
  haloMaterial.opacityNode = isCovering.select(opacity, 0);
  return haloMaterial;
};
