import type { LampLightUniforms } from "#src/models/lamps/LampLightUniforms";
import type { Node } from "three/webgpu";

import { LAMP_CELL_SIZE } from "#src/lamps/constants";
import { positionLocal } from "three/tsl";

// The lamps' light where a part stands, read by its place in its region's own coordinates, which a part placed in the
// World's group by its matrix alone is drawn from
export const createLampLightNode = ({ light, origin, size }: LampLightUniforms): Node<"vec3"> => {
  const cell = positionLocal.sub(origin).div(LAMP_CELL_SIZE).add(0.5);
  return light.sample(cell.div(size)).rgb;
};
