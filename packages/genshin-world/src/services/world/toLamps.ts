import type { Lamp, PlacedGeometry } from "genshin-engine";

import { LAMP_LIGHT_SHARE } from "#src/services/world/constants";
import { GLOW_ATTRIBUTE } from "genshin-engine";
import { Triangle, Vector3 } from "three";

// The windows and lamps of parts, each part one lamp at every place it stands: what its triangles give off over their
// Surface, from the middle of those that give any off
export const toLamps = (glowingLofts: readonly PlacedGeometry[]): Lamp[] => {
  const cornerGlow = new Vector3();
  const triangle = new Triangle();
  const midpoint = new Vector3();
  const scale = new Vector3();
  const triangleGlow = new Vector3();
  return glowingLofts.flatMap(({ geometry, matrices }) => {
    const position = geometry.getAttribute("position");
    const glow = geometry.getAttribute(GLOW_ATTRIBUTE);
    const indices = geometry.getIndex();
    const middle = new Vector3();
    const flux = new Vector3();
    let area = 0;
    for (let index = 0; index < (indices?.count ?? 0); index += 3) {
      const first = indices?.getX(index) ?? 0;
      const second = indices?.getX(index + 1) ?? 0;
      const third = indices?.getX(index + 2) ?? 0;
      triangleGlow
        .fromBufferAttribute(glow, first)
        .add(cornerGlow.fromBufferAttribute(glow, second))
        .add(cornerGlow.fromBufferAttribute(glow, third));
      if (triangleGlow.lengthSq() === 0) continue;
      triangle.setFromAttributeAndIndices(position, first, second, third);
      const triangleArea = triangle.getArea();
      area += triangleArea;
      middle.addScaledVector(triangle.getMidpoint(midpoint), triangleArea);
      flux.addScaledVector(triangleGlow, triangleArea / 3);
    }
    // A part that only shines, as a crystal does, is no lamp
    if (area === 0) return [];
    middle.divideScalar(area);
    return matrices.map((matrix): Lamp => {
      // A copy's surface grows with the square of its scale
      scale.setFromMatrixScale(matrix);
      const surfaceScale = Math.abs(scale.x * scale.y * scale.z) ** (2 / 3) * LAMP_LIGHT_SHARE;
      return {
        flux: [flux.x * surfaceScale, flux.y * surfaceScale, flux.z * surfaceScale],
        position: middle.clone().applyMatrix4(matrix).toArray(),
      };
    });
  });
};
