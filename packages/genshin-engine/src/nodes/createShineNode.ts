import type { Node } from "three/webgpu";

import { SHINE_ATTRIBUTE, SHINE_RIM_ATTRIBUTE } from "#src/nodes/constants";
import { attribute, float, mix, normalView, positionViewDirection } from "three/tsl";

// The light a crystal gives off as the game's crystal program writes it: its own, passing into its rim's by one less
// How far it faces the eye, raised to the rim's power
export const createShineNode = (): Node<"vec3"> => {
  const rim = attribute<"vec4">(SHINE_RIM_ATTRIBUTE, "vec4");
  const rimShare = float(1).sub(normalView.dot(positionViewDirection).saturate()).pow(rim.a);
  return mix(attribute<"vec3">(SHINE_ATTRIBUTE, "vec3"), rim.rgb, rimShare);
};
