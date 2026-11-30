import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsOwnDamageTaken } from "#src/services/kit/checkIsOwnDamageTaken";
import { addKitHold } from "#src/services/kit/effects/addKitHold";
import { countKitHolds } from "#src/services/kit/effects/countKitHolds";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { checkIsReactionNamed } from "#src/services/weapon/passives/checkIsReactionNamed";
import { takeOne } from "@esposter/shared";

const CANOPYS_FAVOR_ID = "canopysFavor";
const REACTION_COOLDOWN_ID = "turquoiseHuntReactionCooldown";
const SKILL_COOLDOWN_ID = "turquoiseHuntSkillCooldown";
// The stacks a nearby party member's reaction gives, which the text states rather than the rank's numbers
const REACTION_STACKS = 3;
const CANOPY_REACTIONS = [{ reactionType: ReactionType.Burning }, { reactionType: ReactionType.Burgeon }];

// Turquoise Hunt at its rank: an Elemental Skill its wielder hits with gains a stack of Canopy's Favor, once every
// Skill cooldown; a Burning or Burgeon a nearby party member triggers gives it three, once every reaction cooldown,
// Whether or not that member is on the field. Each stack raises its Elemental Skill and Burst DMG by the rank's share
// For its seconds, up to the rank's maximum, and each stack runs its own seconds
export const createTurquoiseHuntPassiveModule = (params: number[]): PassiveModule => {
  const skillCooldownSeconds = takeOne(params, 0);
  const reactionCooldownSeconds = takeOne(params, 1);
  const damageBonusPerStack = takeOne(params, 2);
  const stackSeconds = takeOne(params, 3);
  const maximumStacks = takeOne(params, 4);
  return {
    getStrikeDamageBonus: (strike, _enemy, _party, effects) =>
      strike.attackTag === AttackTag.ElementalSkill || strike.attackTag === AttackTag.ElementalBurst
        ? damageBonusPerStack * countKitHolds(effects, strike.combatant.characterId, CANOPYS_FAVOR_ID)
        : 0,
    onKitEvent: (event, { kitEffectState }, combatant) => {
      const { characterId } = combatant;
      if (
        checkIsOwnDamageTaken(event, combatant) &&
        event.attackTag === AttackTag.ElementalSkill &&
        startKitCooldown(kitEffectState, characterId, SKILL_COOLDOWN_ID, skillCooldownSeconds)
      )
        addKitHold(kitEffectState, characterId, {
          id: CANOPYS_FAVOR_ID,
          maximum: maximumStacks,
          seconds: stackSeconds,
        });
      else if (
        event.kind === KitEventKind.ReactionTriggered &&
        event.striker.characterId !== characterId &&
        checkIsReactionNamed(event.reactions, CANOPY_REACTIONS) &&
        startKitCooldown(kitEffectState, characterId, REACTION_COOLDOWN_ID, reactionCooldownSeconds)
      )
        for (let stack = 0; stack < REACTION_STACKS; stack++)
          addKitHold(kitEffectState, characterId, {
            id: CANOPYS_FAVOR_ID,
            maximum: maximumStacks,
            seconds: stackSeconds,
          });
    },
  };
};
