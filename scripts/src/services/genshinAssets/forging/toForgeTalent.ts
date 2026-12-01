import type { ExcelProudSkillRow } from "#src/models/genshinAssets/stats/ExcelProudSkillRow";
import type { ForgeTalent } from "genshin-world";

import { FORGE_TALENT_CHANCE_BASE } from "#src/services/genshinAssets/forging/constants";
import { ForgeTalentKind } from "genshin-world/definitions";

// The forge talent a proud skill level gives, read from its parameters in the layout each forge effect gives them: an
// Extra probability's are the forge type then the chance, a reduce time's the forge type then the share of a unit's
// Seconds saved, and a return material's the chance's base, then the forge type, then the share of each ore refunded.
// A level that gives no forge effect has none
export const toForgeTalent = ({ lifeEffectParams, lifeEffectType }: ExcelProudSkillRow): ForgeTalent | undefined => {
  const [first = 0, second = 0, third = 0] = lifeEffectParams.map(Number);
  switch (lifeEffectType) {
    case "PROUD_EFFECT_FORGE_ADD_EXTRA_PROB":
      return { forgeType: first, kind: ForgeTalentKind.ExtraResult, ratio: second / FORGE_TALENT_CHANCE_BASE };
    case "PROUD_EFFECT_FORGE_REDUCE_TIME":
      return { forgeType: first, kind: ForgeTalentKind.ReduceTime, ratio: second };
    case "PROUD_EFFECT_FORGE_RETURN_MATERIAL":
      return { forgeType: second, kind: ForgeTalentKind.RefundOre, ratio: third };
    default:
      return undefined;
  }
};
