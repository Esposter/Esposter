import type { WaterSurface } from "#src/models/water/WaterSurface";

import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from "three";

// Every still surface of a place in one geometry, each outline filled at its own level and facing up, so all of a
// Region's sea and ponds are one draw
export const createWaterSurfacesGeometry = (surfaces: readonly WaterSurface[]): BufferGeometry => {
  const cornerCount = surfaces.reduce((sum, { outline }) => sum + outline.length, 0);
  const positions = new Float32Array(cornerCount * 3);
  const indices: number[] = [];
  let start = 0;
  for (const { level, outline } of surfaces) {
    // South runs down the page, so an outline is filled counterclockwise as it is seen from above
    const points = outline.map(({ x, z }) => new Vector2(x, -z));
    const contour = ShapeUtils.isClockWise(points) ? points.toReversed() : points;
    for (const [index, { x, y }] of contour.entries()) positions.set([x, level, -y], (start + index) * 3);
    for (const triangle of ShapeUtils.triangulateShape(contour, []))
      for (const corner of triangle) indices.push(start + corner);
    start += outline.length;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
};
