import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgPlayChoice } from "#src/models/gcg/GcgPlayChoice";

import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GcgCardIdModuleMap } from "#src/services/gcg/cards/gcgCardIdModuleMap";
import { checkCanPlaceGcgCard } from "#src/services/gcg/checkCanPlaceGcgCard";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { notifyGcgSummonsDisappeared } from "#src/services/gcg/effects/notifyGcgSummonsDisappeared";
import { getGcgActingRefusal } from "#src/services/gcg/getGcgActingRefusal";
import { passGcgTurn } from "#src/services/gcg/passGcgTurn";
import { payGcgSubjectCost } from "#src/services/gcg/payGcgSubjectCost";
import { placeGcgCard } from "#src/services/gcg/placeGcgCard";
import { pruneGcgZoneCards } from "#src/services/gcg/pruneGcgZoneCards";
import { runGcgSkillUse } from "#src/services/gcg/runGcgSkillUse";
import { switchGcgActiveCharacter } from "#src/services/gcg/switchGcgActiveCharacter";
import { takeOne } from "@esposter/shared";

// A card at a hand index is played, as a fast action, or as a combat action that passes the turn
// When its module says so. A support takes its place in the support zone, equipment is equipped to the target
// Character, and an event is played and gone. The card's own module then takes its effect, with the choice the duel
// Screen gave it, if any. Refused, and the duel left as it was, when the card has no module, its target or zone is not
// One it may take, or its cost is not covered
export const playGcgCard = (
  duel: GcgDuel,
  sideIndex: number,
  handIndex: number,
  targetIndex: number | undefined,
  paidDiceIndices: number[],
  choice?: GcgPlayChoice,
): GcgActionResult => {
  const refusal = getGcgActingRefusal(duel, sideIndex);
  if (refusal !== undefined) return refusal;
  const side = takeOne(duel.sides, sideIndex);
  const cardId = side.hand.at(handIndex);
  const card = side.cards.find(({ id }) => id === cardId);
  const module = card && GcgCardIdModuleMap.get(card.id);
  if (!card || !module || !checkCanPlaceGcgCard(side, card, targetIndex)) return GcgActionResult.Unavailable;
  const context: GcgEffectContext = { duel, sideIndex };
  if (module.checkIsPlayable && !module.checkIsPlayable(context, targetIndex)) return GcgActionResult.Unavailable;
  const payment = payGcgSubjectCost(context, side.activeIndex, { card, skill: undefined }, card.costs, paidDiceIndices);
  if (payment !== GcgActionResult.Done) return payment;
  side.hand = side.hand.filter((_cardId, index) => index !== handIndex);
  placeGcgCard(side, card, targetIndex, module);
  const summonsBeforePlay = duel.sides.map(({ summons }) => [...summons]);
  module.play?.(context, targetIndex, choice);
  for (const [summonsSideIndex, summons] of summonsBeforePlay.entries())
    notifyGcgSummonsDisappeared(duel, summonsSideIndex, summons);
  for (const zoneCard of listGcgFieldCards(side, undefined))
    GcgCardIdModuleMap.get(zoneCard.cardId)?.onCardPlayed?.(context, card, zoneCard);
  const switchIndex = module.switchOnPlay?.(context);
  if (switchIndex !== undefined) switchGcgActiveCharacter(duel, sideIndex, switchIndex);
  const skill = module.skillOnPlay?.(context, targetIndex);
  if (skill) runGcgSkillUse(context, skill);
  if (module.isCombatAction) passGcgTurn(duel, sideIndex);
  pruneGcgZoneCards(duel);
  return GcgActionResult.Done;
};
