import type { GcgDuel } from "#src/models/gcg/GcgDuel";

// The two sides' indices in the round's turn order: the round's first side, then the other
export const getGcgTurnOrderSideIndices = ({ firstSideIndex }: GcgDuel): [number, number] => [
  firstSideIndex,
  1 - firstSideIndex,
];
