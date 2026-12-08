import type { BossMove } from "#src/models/bosses/BossMove";

import { BossMovePhase } from "#src/models/bosses/BossMovePhase";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { createTestBoss } from "#src/services/bosses/createTestBoss.test";
import { startBossMove } from "#src/services/bosses/startBossMove";
import { stepEnemy } from "#src/services/enemy/stepEnemy";
import { describe, expect, test } from "vitest";

describe(startBossMove, () => {
  // Two made-up moves, the boss making the first of them next
  const MOVES: BossMove[] = [
    { atkPercent: 100, name: "Made-up Sweep", recoverySeconds: 1, windupSeconds: 1 },
    { atkPercent: 50, name: "Made-up Pulse", recoverySeconds: 2, windupSeconds: 0.5 },
  ];

  test("starts the named move as the boss's next, and winds it up on the next step within attack range", () => {
    expect.hasAssertions();

    const boss = createTestBoss({ state: EnemyState.Chase });

    expect(startBossMove(boss, MOVES, "Made-up Pulse")).toBe(true);
    expect(boss.moveIndex).toBe(1);
    expect(boss.attackCooldownSeconds).toBe(0);

    // The boss stands on its target, so its step finds the target in range and winds the move up
    stepEnemy(boss, boss.position, 1);

    expect(boss.state).toBe(EnemyState.Windup);
  });

  test("leaves a boss that is mid-move on the move it is making", () => {
    expect.hasAssertions();

    const boss = createTestBoss({ attackCooldownSeconds: 3, state: EnemyState.Windup });

    expect(startBossMove(boss, MOVES, "Made-up Pulse")).toBe(false);
    expect(boss.moveIndex).toBe(0);
    expect(boss.attackCooldownSeconds).toBe(3);
  });

  test("starts the copy of a move that shares its name with another, the one its phase makes", () => {
    expect.hasAssertions();

    const phasedMoves: BossMove[] = [
      { atkPercent: 100, name: "Made-up Sweep", phase: BossMovePhase.Normal, recoverySeconds: 1, windupSeconds: 1 },
      { atkPercent: 50, name: "Made-up Sweep", phase: BossMovePhase.Enraged, recoverySeconds: 1, windupSeconds: 1 },
    ];
    const boss = createTestBoss({ isEnraged: true, state: EnemyState.Chase });

    expect(startBossMove(boss, phasedMoves, "Made-up Sweep")).toBe(true);
    expect(boss.moveIndex).toBe(1);
  });

  test("starts nothing for a move the boss does not make", () => {
    expect.hasAssertions();

    const boss = createTestBoss({ state: EnemyState.Chase });

    expect(startBossMove(boss, MOVES, "Made-up Platform Attack")).toBe(false);
    expect(boss.moveIndex).toBe(0);
  });
});
