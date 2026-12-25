import { TOWARD_VIEWER } from "#src/services/genshinAssets/fit/constants";
import { Quaternion, Vector3 } from "three";

// The golden angle, whose turns never line up
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
// Views spread evenly over a sphere round a mesh, each the turn that faces that side of it to the viewer
export const spreadViews = (count: number): Quaternion[] =>
  Array.from({ length: count }, (_view, index) => {
    const z = 1 - (2 * index + 1) / count;
    const radius = Math.sqrt(1 - z * z);
    const side = new Vector3(radius * Math.cos(index * GOLDEN_ANGLE), radius * Math.sin(index * GOLDEN_ANGLE), z);
    return new Quaternion().setFromUnitVectors(side, TOWARD_VIEWER);
  });
