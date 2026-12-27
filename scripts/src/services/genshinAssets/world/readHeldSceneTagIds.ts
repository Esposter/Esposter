import type { ExcelClientSceneTagRow } from "#src/models/genshinAssets/world/ExcelClientSceneTagRow";
import type { ExcelSceneTagRow } from "#src/models/genshinAssets/world/ExcelSceneTagRow";

import { toHeldSceneTagIds } from "#src/services/genshinAssets/world/toHeldSceneTagIds";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";

// The ids of the scene tags that hold in the open world as a player first finds it, from the game's own tables. They
// Are the same for every stream, so a caller reads them once for all of its streams
export const readHeldSceneTagIds = (): Set<number> =>
  toHeldSceneTagIds(
    readExcelTable<ExcelSceneTagRow>("SceneTagConfigData"),
    readExcelTable<ExcelClientSceneTagRow>("ClientSceneTagConfigData"),
  );
