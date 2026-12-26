import type { ReliefCells } from "#src/models/genshinAssets/relief/ReliefCells";
import type { ReliefRamp } from "#src/models/genshinAssets/relief/ReliefRamp";

import { getReliefColor } from "#src/services/genshinAssets/relief/getReliefColor";
import sharp from "sharp";

// How far one area's colours run into its neighbour's, in cells, so the line between two areas is not drawn as an edge
const AREA_BLEND_CELLS = 12;
// The whole of a cell's colours, as an area's share of them is held in a byte
const MAX_SHARE = 255;
// The relief's pixels, red, green, blue and alpha a cell: each cell in its area's colours for its height and slope, in
// The light it lies in, clear off every area. Land under water is drawn in its depth's colour alone, as the painted map
// Shades no sea bed
export const paintRelief = async (
  { columns, heights, lights, rows, slopes }: ReliefCells,
  areaIndices: Uint8Array,
  areaRampMap: ReadonlyMap<number, ReliefRamp>,
): Promise<Buffer> => {
  const colors = new Float32Array(heights.length * 3);
  const shares = new Float32Array(heights.length);
  for (const [areaIndex, ramp] of areaRampMap) {
    // oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one area held at a time
    const areaShares = await sharp(
      areaIndices.map((index) => (index === areaIndex ? MAX_SHARE : 0)),
      { raw: { channels: 1, height: rows, width: columns } },
    )
      .blur(AREA_BLEND_CELLS)
      .extractChannel(0)
      .raw()
      .toBuffer();
    for (const [cell, share] of areaShares.entries()) {
      if (!areaIndices[cell] || share === 0) continue;
      const color = getReliefColor(ramp, heights[cell] ?? 0, slopes[cell] ?? 0);
      for (const [channel, value] of color.entries()) {
        const offset = cell * 3 + channel;
        colors[offset] = (colors[offset] ?? 0) + value * share;
      }
      shares[cell] = (shares[cell] ?? 0) + share;
    }
  }
  const pixels = Buffer.alloc(heights.length * 4);
  for (const [cell, share] of shares.entries()) {
    if (share === 0) continue;
    const light = (heights[cell] ?? 0) > 0 ? (lights[cell] ?? 1) : 1;
    for (let channel = 0; channel < 3; channel++)
      pixels[cell * 4 + channel] = Math.min(Math.round(((colors[cell * 3 + channel] ?? 0) / share) * light), 255);
    pixels[cell * 4 + 3] = 255;
  }
  return pixels;
};
