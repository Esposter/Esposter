import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { FRIED_EGG_ID } from "#src/services/gcg/cards/constants";
import { GCG_FOOD_STATUS_CARD_IDS } from "#src/services/gcg/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { createGcgZoneCard } from "#src/services/gcg/effects/createGcgZoneCard";
import { healGcgCharacter } from "#src/services/gcg/effects/healGcgCharacter";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { reviveGcgCharacter } from "#src/services/gcg/effects/reviveGcgCharacter";
import { takeOne } from "@esposter/shared";

// Fried Egg, a food: a defeated target is revived to 1 HP and healed for 1 HP more, and the food is held as a status
// Until the round ends. One character a round is revived this way, and a food-holding character eats no other food
export const friedEgg: GcgCardModule = {
  checkIsPlayable: ({ duel, sideIndex }, targetIndex) => {
    const side = takeOne(duel.sides, sideIndex);
    const character = targetIndex === undefined ? undefined : side.characters.at(targetIndex);
    return (
      character?.hp === 0 &&
      checkIsGcgRoundUseLeft(side, FRIED_EGG_ID) &&
      !character.statuses.some(({ cardId }) => GCG_FOOD_STATUS_CARD_IDS.includes(cardId))
    );
  },
  initialRounds: 1,
  play: ({ duel, sideIndex }, targetIndex) => {
    const side = takeOne(duel.sides, sideIndex);
    const character = targetIndex === undefined ? undefined : side.characters.at(targetIndex);
    if (!character) return;
    recordGcgRoundUse(side, FRIED_EGG_ID);
    reviveGcgCharacter(character, 1);
    healGcgCharacter(character, 1);
    character.statuses.push(createGcgZoneCard(FRIED_EGG_ID, friedEgg));
  },
};
