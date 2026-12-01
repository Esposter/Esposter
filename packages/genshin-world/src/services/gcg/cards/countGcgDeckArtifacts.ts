import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";

export const countGcgDeckArtifacts = (side: GcgSideState): number =>
  side.deckCardIds.filter((cardId) => side.cards.find((card) => card.id === cardId)?.kind === GcgCardKind.Artifact)
    .length;
