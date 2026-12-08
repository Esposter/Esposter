// The phase a boss makes a move in: a boss makes its normal moves until it enrages, then only its enraged ones. A move
// With no phase is made in either
export const BossMovePhase = { Enraged: "Enraged", Normal: "Normal" } as const;
export type BossMovePhase = (typeof BossMovePhase)[keyof typeof BossMovePhase];
