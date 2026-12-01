import type { ExcelReputationFunctionRow } from "#src/models/genshinAssets/reputation/ExcelReputationFunctionRow";

import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// Every Reputation function a level can open, by its function id, with the name the game gives it as its text id. A
// Level's unlock line is the names of its functions, so the Reputation screen reads each one here as it draws a level
export const buildReputationFunctions = (): Record<string, unknown> => ({
  [`${GameDataset.Reputation}/functions`]: readExcelTable<ExcelReputationFunctionRow>(
    "ReputationFunctionExcelConfigData",
  )
    .map(({ functionId, nameTextMapHash }) => ({ functionId, nameTextId: String(nameTextMapHash) }))
    .toSorted((firstFunction, secondFunction) => firstFunction.functionId - secondFunction.functionId),
});
