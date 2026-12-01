import type { ForgeTalent } from "#src/models/forging/ForgeTalent";

import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { FORGE_ENHANCEMENT_TYPE } from "#src/services/forging/constants";

// The forging talent each character's passive gives, by the character's id, from the game's proud skill and skill depot
// Tables. Each talent's ratio is the game's own: the extra result's chance of 2000 in 10000, the ore share of 0.15 and
// The seconds of 0.2 saved
export const AvatarIdForgeTalentMap: Record<number, ForgeTalent> = {
  10_000_016: { forgeType: 5, kind: ForgeTalentKind.RefundOre, ratio: 0.15 },
  10_000_022: { forgeType: FORGE_ENHANCEMENT_TYPE, kind: ForgeTalentKind.ReduceTime, ratio: 0.2 },
  10_000_030: { forgeType: 7, kind: ForgeTalentKind.RefundOre, ratio: 0.15 },
  10_000_032: { forgeType: FORGE_ENHANCEMENT_TYPE, kind: ForgeTalentKind.ExtraResult, ratio: 0.2 },
  10_000_037: { forgeType: 4, kind: ForgeTalentKind.RefundOre, ratio: 0.15 },
};
