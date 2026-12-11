import type { BossMove } from "#src/models/bosses/BossMove";

import { BossMovePhase } from "#src/models/bosses/BossMovePhase";
import { computeAvailableMoveIndex } from "#src/services/bosses/computeAvailableMoveIndex";
import { createTestBoss } from "#src/services/bosses/createTestBoss.test";
import { describe, expect, test } from "vitest";

describe(computeAvailableMoveIndex, () => {
  // Two normal moves, then two enraged ones
  const MOVES: BossMove[] = [
    { atkPercent: 0, name: "name", phase: BossMovePhase.Normal, recoverySeconds: 0, windupSeconds: 0 },
    { atkPercent: 0, name: "name", phase: BossMovePhase.Normal, recoverySeconds: 0, windupSeconds: 0 },
    { atkPercent: 0, name: "name", phase: BossMovePhase.Enraged, recoverySeconds: 0, windupSeconds: 0 },
    { atkPercent: 0, name: "name", phase: BossMovePhase.Enraged, recoverySeconds: 0, windupSeconds: 0 },
  ];

  test("an enraged boss skips its normal moves, a normal boss its enraged ones, wrapping round the list", () => {
    expect.hasAssertions();

    expect(computeAvailableMoveIndex(createTestBoss({ isEnraged: true }), MOVES, 0)).toBe(2);
    expect(computeAvailableMoveIndex(createTestBoss({ isEnraged: false }), MOVES, 2)).toBe(0);
  });
});
