import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { checkIsKitShielded } from "#src/services/kit/effects/checkIsKitShielded";
import { checkIsCharacterOnField } from "#src/services/party/checkIsCharacterOnField";
import { takeOne } from "@esposter/shared";

// Desert Watch at its rank: an Elemental Skill hit the wielder deals, and damage it takes, each raise its ATK by the
// Rank's amount for the rank's seconds, whether or not it is on the field. Its Max HP rises by the rank's last amount
// While it is not protected by a shield on the field
export const createDesertWatchPassiveModule = (params: number[]): PassiveModule => {
  const skillAmount = takeOne(params, 0);
  const skillSeconds = takeOne(params, 1);
  const damageAmount = takeOne(params, 2);
  const damageSeconds = takeOne(params, 3);
  const maximumHealthShare = takeOne(params, 4);
  return {
    getPassiveBonuses: (combatant, _healthShare, deployedCombatants, effects) =>
      checkIsKitShielded(effects, checkIsCharacterOnField(deployedCombatants, combatant.characterId))
        ? []
        : [{ amount: maximumHealthShare, attribute: Attribute.HealthPercent }],
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (
        event.kind === KitEventKind.DamageTaken &&
        event.striker.characterId === combatant.characterId &&
        event.attackTag === AttackTag.ElementalSkill
      )
        buffKitMember(kitEffectState, combatant.characterId, {
          amount: skillAmount,
          attribute: Attribute.AttackPercent,
          secondsRemaining: skillSeconds,
          source: "desertWatchSkill",
        });
      else if (event.kind === KitEventKind.PartyMemberStruck && event.struckCharacterId === combatant.characterId)
        buffKitMember(kitEffectState, combatant.characterId, {
          amount: damageAmount,
          attribute: Attribute.AttackPercent,
          secondsRemaining: damageSeconds,
          source: "desertWatchDamage",
        });
    },
  };
};
