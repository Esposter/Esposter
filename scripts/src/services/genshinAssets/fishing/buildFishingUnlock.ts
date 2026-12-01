import type { MaterialRow } from "#src/models/genshinAssets/shared/MaterialRow";
import type { DumpedMainQuest } from "#src/models/genshinText/DumpedMainQuest";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { FISHING_UNLOCK_QUEST_ID } from "#src/services/genshinAssets/fishing/constants";
import { SERENITEA_POT_ITEM_ID } from "#src/services/genshinAssets/gadgets/constants";
import { MATERIAL_TABLE_NAME } from "#src/services/genshinAssets/items/constants";
import { MAIN_QUEST_TABLE_NAME } from "#src/services/genshinText/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameDataset } from "genshin-world/definitions";

// The Serenitea Pot, held as its material, and the main quest whose finish unlocks fishing with it. Each is checked
// Against its own table, so the record names rows the dump holds
export const buildFishingUnlock = (): GameDataBuild => {
  if (!readExcelTable<MaterialRow>(MATERIAL_TABLE_NAME).some(({ id }) => id === SERENITEA_POT_ITEM_ID))
    throw new InvalidOperationError(Operation.Read, String(SERENITEA_POT_ITEM_ID), "is no material in the dump");
  if (!readExcelTable<DumpedMainQuest>(MAIN_QUEST_TABLE_NAME).some(({ id }) => id === FISHING_UNLOCK_QUEST_ID))
    throw new InvalidOperationError(Operation.Read, String(FISHING_UNLOCK_QUEST_ID), "is no quest in the dump");
  return {
    notes: [`the Serenitea Pot ${SERENITEA_POT_ITEM_ID} and quest ${FISHING_UNLOCK_QUEST_ID} unlock fishing`],
    objects: {
      [`${GameDataset.Fishing}/unlock`]: { potItemId: SERENITEA_POT_ITEM_ID, questId: FISHING_UNLOCK_QUEST_ID },
    },
  };
};
