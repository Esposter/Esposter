import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { YAKSHAS_MASK_ID } from "#src/services/gcg/cards/constants";
import { takeOne } from "@esposter/shared";

// The Yaksha's Mask attached to a character, if she has one
export const findYakshasMask = (
  duel: GcgDuel,
  sideIndex: number,
  characterIndex: number | undefined,
): GcgZoneCard | undefined =>
  characterIndex === undefined
    ? undefined
    : takeOne(duel.sides, sideIndex)
        .characters.at(characterIndex)
        ?.statuses.find(({ cardId }) => cardId === YAKSHAS_MASK_ID);
