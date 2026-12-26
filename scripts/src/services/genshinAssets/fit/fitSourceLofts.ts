import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { Loft } from "genshin-engine";

import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { readMeshPaint } from "#src/services/genshinAssets/fit/readMeshPaint";

// A built part as lofts in its mesh's own frame, each in the colour its material paints it
export const fitSourceLofts = async (assets: string, source: PartSource): Promise<Loft[]> => {
  const { faces, readFacePaint, vertices } = await readMeshPaint(assets, source);
  return fitMeshLofts(vertices, faces, readFacePaint);
};
