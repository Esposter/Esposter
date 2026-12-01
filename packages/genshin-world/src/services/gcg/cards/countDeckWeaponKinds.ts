import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";

// The number of different weapon kinds the side's deck originally includes, read from its cards' weapon kinds
export const countDeckWeaponKinds = (side: GcgSideState): number =>
  new Set(
    side.deckCardIds.flatMap((cardId) => {
      const card = side.cards.find(({ id }) => id === cardId);
      return card?.kind === GcgCardKind.Weapon && card.weapon !== undefined ? [card.weapon] : [];
    }),
  ).size;
