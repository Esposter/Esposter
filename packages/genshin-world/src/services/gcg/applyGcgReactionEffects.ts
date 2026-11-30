import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { Element } from "#src/models/shared/Element";
import type { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";

import { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";
import { GCG_PIERCING_DAMAGE, GCG_SPREAD_DAMAGE } from "#src/services/gcg/constants";
import { createGcgActiveCharacterSwitch } from "#src/services/gcg/createGcgActiveCharacterSwitch";
import { applyGcgNonDamageReactionEffects } from "#src/services/gcg/effects/applyGcgNonDamageReactionEffects";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { modifyGcgDamageDealt } from "#src/services/gcg/effects/modifyGcgDamageDealt";
import { hurtGcgCharacter } from "#src/services/gcg/hurtGcgCharacter";
import { pierceGcgCharacters } from "#src/services/gcg/pierceGcgCharacters";
import { recordGcgHit } from "#src/services/gcg/recordGcgHit";
import { takeGcgFrozenBonus } from "#src/services/gcg/takeGcgFrozenBonus";
import { takeOne } from "@esposter/shared";

// The effects a reaction leaves after its hit: the piercing and the spread it sends to the other opposing characters,
// And, through the effects that deal no DMG, the rest of what it leaves
export const applyGcgReactionEffects = (
  duel: GcgDuel,
  sourceSideIndex: number,
  hit: GcgCharacterState,
  reaction: GcgReactionKind,
  aura: Element,
  dealt: GcgDealtDamage[],
  context: GcgEffectContext,
  dealDamage: typeof applyGcgDamage,
): void => {
  const sourceSide = takeOne(duel.sides, sourceSideIndex);
  const targetSide = takeOne(duel.sides, 1 - sourceSideIndex);
  const otherTargets = targetSide.characters.filter((character) => character !== hit && character.hp > 0);
  // The piercing or spread the reaction sends to the other opposing characters is one damage its side deals, so the
  // Modifiers bear on it once however many characters it reaches. It carries the skill, but not the Plunging Attack
  // Bonus, which is the skill's own hit's
  const eventContext: GcgEffectContext = { duel, sideIndex: sourceSideIndex, skill: context.skill };
  if (reaction === GcgReactionKind.Superconduct || reaction === GcgReactionKind.ElectroCharged)
    pierceGcgCharacters(duel, sourceSideIndex, otherTargets, GCG_PIERCING_DAMAGE, dealt, context.skill);
  else if (reaction === GcgReactionKind.Swirl) {
    if (otherTargets.length > 0) {
      const spread = modifyGcgDamageDealt(eventContext, { damageType: aura, value: GCG_SPREAD_DAMAGE });
      for (const other of otherTargets) {
        recordGcgHit(dealt, other, spread.damageType);
        hurtGcgCharacter(duel, sourceSideIndex, other, spread.value + takeGcgFrozenBonus(other, spread.damageType), {
          isPiercing: false,
        });
      }
    }
    for (const zoneCard of listGcgFieldCards(sourceSide, undefined))
      duel.cardModules.get(zoneCard.cardId)?.onSwirl?.({ duel, sideIndex: sourceSideIndex }, zoneCard, aura);
  }
  applyGcgNonDamageReactionEffects(
    duel,
    sourceSideIndex,
    1 - sourceSideIndex,
    hit,
    reaction,
    createGcgActiveCharacterSwitch((...damageArguments) => {
      dealDamage(...damageArguments);
    }),
  );
};
