import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsOwnDamageTaken } from "#src/services/kit/checkIsOwnDamageTaken";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { checkIsReactionNamed } from "#src/services/weapon/passives/checkIsReactionNamed";
import { takeOne } from "@esposter/shared";

const SWIRL_REACTIONS = [{ reactionType: ReactionType.Swirl }, { reactionType: ReactionType.StellarSwirl }];

// Bathhouses, Hawks, and Narukami at its rank: Elemental Mastery rises by the rank's amount for its seconds after its
// Wielder triggers a Swirl or a Stellar Swirl, by the second amount for the second seconds after its Elemental Skill
// Hits an opponent, and by the third amount for the third seconds after its Elemental Burst hits one
export const createBathhousesHawksAndNarukamiPassiveModule = (params: number[]): PassiveModule => {
  const swirlMastery = takeOne(params, 0);
  const skillMastery = takeOne(params, 1);
  const burstMastery = takeOne(params, 2);
  const swirlSeconds = takeOne(params, 3);
  const skillSeconds = takeOne(params, 4);
  const burstSeconds = takeOne(params, 5);
  return {
    onKitEvent: (event, { kitEffectState }, combatant) => {
      const { characterId } = combatant;
      const buffElementalMastery = (amount: number, secondsRemaining: number, source: string): void => {
        buffKitMember(kitEffectState, characterId, {
          amount,
          attribute: Attribute.ElementalMastery,
          secondsRemaining,
          source,
        });
      };
      if (
        event.kind === KitEventKind.ReactionTriggered &&
        event.striker.characterId === characterId &&
        checkIsReactionNamed(event.reactions, SWIRL_REACTIONS)
      )
        buffElementalMastery(swirlMastery, swirlSeconds, "bathhousesSwirl");
      else if (checkIsOwnDamageTaken(event, combatant))
        if (event.attackTag === AttackTag.ElementalSkill)
          buffElementalMastery(skillMastery, skillSeconds, "bathhousesSkill");
        else if (event.attackTag === AttackTag.ElementalBurst)
          buffElementalMastery(burstMastery, burstSeconds, "bathhousesBurst");
    },
  };
};
