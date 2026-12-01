import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { TIMAEUS_ID } from "#src/services/gcg/cards/constants";
import { countGcgDeckArtifacts } from "#src/services/gcg/cards/countGcgDeckArtifacts";
import { countGcgDiceCost } from "#src/services/gcg/countGcgDiceCost";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { drawRandomGcgCard } from "#src/services/gcg/effects/drawRandomGcgCard";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const ARTIFACTS_IN_DECK_TO_DRAW = 6;
// Timaeus: it comes with two Transmutation Materials and gains one at each End Phase. When played, with at least six
// Artifact cards in the deck it was built with, it draws one Artifact Card at random from the rest of the deck. Once
// Per Round, when an artifact Card is played, it spends materials equal to the Artifact's total cost, and that Artifact
// Is equipped for free
export const timaeus: GcgCardModule = {
  initialCounter: 2,
  onCostPaid: ({ duel, sideIndex }, subject, zoneCard) => {
    recordGcgRoundUse(takeOne(duel.sides, sideIndex), TIMAEUS_ID);
    zoneCard.counter -= countGcgDiceCost(subject.card?.costs ?? []);
  },
  onEndPhase: (_context, zoneCard) => {
    zoneCard.counter += 1;
    return undefined;
  },
  play: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    if (countGcgDeckArtifacts(side) < ARTIFACTS_IN_DECK_TO_DRAW) return;
    drawRandomGcgCard(side, GcgCardKind.Artifact, duel.random, duel.rule.handCardLimit);
  },
  reduceCost: ({ duel, sideIndex }, subject, zoneCard) => {
    if (subject.card?.kind !== GcgCardKind.Artifact) return undefined;
    if (!checkIsGcgRoundUseLeft(takeOne(duel.sides, sideIndex), TIMAEUS_ID)) return undefined;
    if (zoneCard.counter < countGcgDiceCost(subject.card.costs)) return undefined;
    return { count: countGcgDiceCost(subject.costs) };
  },
};
