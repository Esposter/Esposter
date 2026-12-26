import type { TerrainBounds } from "genshin-engine";
import type { CatalogueRegion } from "genshin-world";

import { RELIEF_CELL_SIZE } from "genshin-world/definitions";
import sharp from "sharp";

// Which of the areas each cell of a relief lies in, as the area's place in the list counted from 1, and 0 off them all.
// The outlines are filled as shapes, so a region's millions of cells cost one drawing instead of a distance each
export const drawAreaIndices = async (
  areas: CatalogueRegion["areas"],
  { maxX, maxZ, minX, minZ }: TerrainBounds,
): Promise<Uint8Array> => {
  const [width, height] = [maxX - minX, maxZ - minZ];
  const polygons = areas
    .map(({ outline }, index) => {
      const points = outline.map((point) => `${point.x},${point.z}`).join(" ");
      return `<polygon points="${points}" fill="rgb(${index + 1},0,0)" shape-rendering="crispEdges"/>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width / RELIEF_CELL_SIZE}" height="${height / RELIEF_CELL_SIZE}" viewBox="${minX} ${minZ} ${width} ${height}">${polygons}</svg>`;
  return sharp(Buffer.from(svg)).extractChannel("red").raw().toBuffer();
};
