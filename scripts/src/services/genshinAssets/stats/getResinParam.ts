import type { ResinParam } from "genshin-world";

import { readConstValue } from "#src/services/genshinAssets/shared/readConstValue";
import { RESIN_PARAM_CONST_NAME } from "#src/services/genshinAssets/stats/constants";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { resinParamSchema } from "genshin-world/definitions";

// The Original Resin constants the game's constant table holds in its one row, in the order the row gives them: the
// Refill cap, the regeneration cap, the minutes a point regenerates in, the Original Resin a Primogem refill restores,
// And the Primogems each refill of a day costs. The record is checked against the World's schema as it is built
export const getResinParam = (): ResinParam => {
  const [refillCap, regenerationCap, regenerationMinutes, primogemRestore, refillPrices] =
    readConstValue(RESIN_PARAM_CONST_NAME);
  return resinParamSchema.parse({
    originalResinCap: Number(regenerationCap),
    originalResinRefillCap: Number(refillCap),
    originalResinRegenMinutes: Number(regenerationMinutes),
    primogemResinRefillPrices: parseNumbers(refillPrices ?? "", RESIN_PARAM_CONST_NAME),
    primogemResinRestore: Number(primogemRestore),
  });
};
