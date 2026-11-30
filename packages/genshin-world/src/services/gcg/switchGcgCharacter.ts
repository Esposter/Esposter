import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GcgCostKind } from "#src/models/gcg/GcgCostKind";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { GcgCardIdModuleMap } from "#src/services/gcg/cards/gcgCardIdModuleMap";
import { GcgEffectNameSkillModuleMap } from "#src/services/gcg/cards/gcgEffectNameSkillModuleMap";
import { GCG_SWITCH_DICE_COUNT } from "#src/services/gcg/constants";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { getGcgActingRefusal } from "#src/services/gcg/getGcgActingRefusal";
import { passGcgTurn } from "#src/services/gcg/passGcgTurn";
import { payGcgSubjectCost } from "#src/services/gcg/payGcgSubjectCost";
import { switchGcgActiveCharacter } from "#src/services/gcg/switchGcgActiveCharacter";
import { takeOne } from "@esposter/shared";

// A combat action: the side pays one die of any face, fewer where the field reduces the switch.
// Its payment makes a standing character on standby its active one, and the turn passes.
// A switch the field makes fast passes no turn.
// Each card on the field then hears the switch, and the damage it deals after it is dealt.
// It is refused for the active character itself, for a character who is down, or for dice that cannot be paid.
export const switchGcgCharacter = (
  duel: GcgDuel,
  sideIndex: number,
  characterIndex: number,
  paidDiceIndices: number[],
): GcgActionResult => {
  const refusal = getGcgActingRefusal(duel, sideIndex);
  if (refusal !== undefined) return refusal;
  const side = takeOne(duel.sides, sideIndex);
  const next = side.characters.at(characterIndex);
  const active = side.characters.at(side.activeIndex);
  if (!next || next.hp <= 0 || characterIndex === side.activeIndex || !active) return GcgActionResult.Unavailable;
  const payment = payGcgSubjectCost(
    { duel, sideIndex },
    side.activeIndex,
    { card: undefined, skill: undefined, switchTo: characterIndex },
    [{ count: GCG_SWITCH_DICE_COUNT, kind: GcgCostKind.Unaligned }],
    paidDiceIndices,
  );
  if (payment !== GcgActionResult.Done) return payment;
  const isFast =
    active.character.skills.some(
      ({ effect, kind }) =>
        kind === GcgSkillKind.Passive &&
        GcgEffectNameSkillModuleMap.get(effect)?.checkIsSwitchFast?.({ duel, sideIndex }) === true,
    ) ||
    listGcgFieldCards(side, undefined).some(
      (zoneCard) => GcgCardIdModuleMap.get(zoneCard.cardId)?.checkIsSwitchFast?.({ duel, sideIndex }) === true,
    );
  switchGcgActiveCharacter(duel, sideIndex, characterIndex);
  if (!isFast) passGcgTurn(duel, sideIndex);
  return GcgActionResult.Done;
};
