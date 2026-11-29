import type { ImageRegion } from "#src/models/recreation/image/ImageRegion";
import type { TrailMeasure } from "#src/services/genshinParity/trail/measureTrail";

import { writeFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";

// The trail written as JSON beside its capture, as `<capture>.trail.json` with the region it was read from. Returns the
// File's path
export const writeTrailMeasure = async (
  clipPath: string,
  rect: ImageRegion,
  measure: TrailMeasure,
): Promise<string> => {
  const measurementPath = join(dirname(clipPath), `${basename(clipPath, extname(clipPath))}.trail.json`);
  await writeFile(
    measurementPath,
    `${JSON.stringify({ clip: basename(clipPath), region: rect, ...measure }, null, 2)}\n`,
  );
  return measurementPath;
};
