import type { Node, TextureNode } from "three/webgpu";

import { LAMP_SHADOW_BIAS, LAMP_SHADOW_SIZE } from "#src/lamps/constants";
import { int, ivec2, mix, normalWorld, step, textureLoad, vec2 } from "three/tsl";

interface LampShadowOptions {
  // The way the lamp looks
  direction: Node<"vec3">;
  // From the lamp to the place lit, in metres
  fromLamp: Node<"vec3">;
  // The lamp's own texel of the lamps' texture for it (`LampTexel.Shadow`)
  shadow: Node<"vec4">;
  shadows: TextureNode;
  // One over the lamp's reach squared
  squaredReachShare: Node<"float">;
}
// How much of a lamp's light reaches a place past what stands in its way, for a lamp that has a shadow: the place is
// Held to each of the four texels round where the lamp sees it, and lit by how near it is to those that let the light
// By. It is read a texel's breadth off its own face, so a face does not shade itself
export const createLampShadowNode = ({
  direction,
  fromLamp,
  shadow,
  shadows,
  squaredReachShare,
}: LampShadowOptions): Node<"float"> => {
  const side = shadow.xyz;
  const texelBreadth = fromLamp
    .dot(direction)
    .mul(2 / LAMP_SHADOW_SIZE)
    .div(side.length());
  const seen = fromLamp.add(normalWorld.mul(texelBreadth)).toVar();
  const depth = seen.dot(direction).toVar();
  const place = vec2(seen.dot(side), seen.dot(side.cross(direction)))
    .div(depth)
    .add(1)
    .mul(LAMP_SHADOW_SIZE / 2)
    .sub(0.5)
    .toVar();
  const nearest = depth.mul(squaredReachShare.sqrt()).sub(LAMP_SHADOW_BIAS).toVar();
  const row = int(shadow.w).toVar();
  const readLit = (x: number, y: number): Node<"float"> => {
    const texel = ivec2(
      place
        .floor()
        .add(vec2(x, y))
        .clamp(0, LAMP_SHADOW_SIZE - 1),
    );
    return step(nearest, textureLoad(shadows, ivec2(texel.y.mul(LAMP_SHADOW_SIZE).add(texel.x), row)).x);
  };
  const share = place.fract();
  const lit = mix(mix(readLit(0, 0), readLit(1, 0), share.x), mix(readLit(0, 1), readLit(1, 1), share.x), share.y);
  return mix(shadow.w.fract(), 1, lit);
};
