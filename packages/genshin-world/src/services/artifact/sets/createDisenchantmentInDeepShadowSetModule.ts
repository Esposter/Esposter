import type { ArtifactSetBonus } from "#src/models/artifact/ArtifactSetBonus";
import type { ReactionType } from "#src/models/combat/ReactionType";
import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { StellarReactionType } from "#src/models/combat/StellarReactionType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { getOwnReactionDamageBonus } from "#src/services/artifact/sets/getOwnReactionDamageBonus";
import { SUPERCONDUCT_STATUS_ID } from "#src/services/combat/damage/constants";
import { takeOne } from "@esposter/shared";

// Disenchantment in Deep Shadow's four-piece. The first param raises the DMG the wearer's own Superconduct
// Reactions deal, and the second the CRIT Rate the wearer's attacks gain against an enemy under Superconduct.
// The third raises the DMG the wearer's own Stellar-Conduct deals, which a direct Stellar hit takes through its
// Reaction's party bonuses
export const createDisenchantmentInDeepShadowSetModule = (bonus: ArtifactSetBonus): PassiveModule => {
  const superconductDamageBonus = takeOne(bonus.params, 0);
  const criticalRateBonus = takeOne(bonus.params, 1);
  const stellarConductDamageBonus = takeOne(bonus.params, 2);
  const reactionTypeDamageBonusMap = new Map<ReactionType, number>([
    [StellarReactionType.StellarConduct, stellarConductDamageBonus],
    [TransformativeReactionType.Superconduct, superconductDamageBonus],
  ]);
  return {
    getPartyReactionBonus: (member, reaction) =>
      getOwnReactionDamageBonus(member, reaction, reactionTypeDamageBonusMap),
    getStrikeCriticalRateBonus: (_strike, enemy) =>
      enemy.statuses.some(({ id }) => id === SUPERCONDUCT_STATUS_ID) ? criticalRateBonus : 0,
  };
};
