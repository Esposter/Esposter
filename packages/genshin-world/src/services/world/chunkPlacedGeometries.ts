import type { PlacedGeometry } from "genshin-engine";

// Placed geometries in the order they come, gathered into groups of no more corners than the limit, a geometry past it
// On its own
export const chunkPlacedGeometries = (
  placedGeometries: readonly PlacedGeometry[],
  vertexLimit: number,
): PlacedGeometry[][] => {
  const chunks: PlacedGeometry[][] = [];
  let vertexCount = Infinity;
  for (const placedGeometry of placedGeometries) {
    const { count } = placedGeometry.geometry.getAttribute("position");
    vertexCount += count;
    if (vertexCount > vertexLimit) {
      chunks.push([]);
      vertexCount = count;
    }
    chunks.at(-1)?.push(placedGeometry);
  }
  return chunks;
};
