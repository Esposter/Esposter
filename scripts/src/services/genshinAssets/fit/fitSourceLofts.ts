import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { Loft } from "genshin-engine";

import { checkIsLeafMesh } from "#src/services/genshinAssets/fit/checkIsLeafMesh";
import { checkIsSheetMesh } from "#src/services/genshinAssets/fit/checkIsSheetMesh";
import { fitCrownLoft } from "#src/services/genshinAssets/fit/fitCrownLoft";
import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { fitSheetLofts } from "#src/services/genshinAssets/fit/fitSheetLofts";
import { readMeshPaint } from "#src/services/genshinAssets/fit/readMeshPaint";

// The game names its conifers in Chinese, each a kind of "song", the pine
const CONIFER_REGEX = /Song_/u;
// A part as lofts in its mesh's own frame, each in the colour its material paints it: a tree's leaves as its crown, a
// Sheet of ice by the paint laid over it, and anything solid piece by piece
export const fitSourceLofts = async (assets: string, source: PartSource): Promise<Loft[]> => {
  const paint = await readMeshPaint(assets, source);
  if (checkIsSheetMesh(source.mesh)) return fitSheetLofts(paint);
  if (!checkIsLeafMesh(source.mesh)) return fitMeshLofts(paint.vertices, paint.faces, paint.readFacePaint);
  const crown = fitCrownLoft(paint, { isConifer: CONIFER_REGEX.test(source.mesh) });
  return crown ? [crown] : [];
};
