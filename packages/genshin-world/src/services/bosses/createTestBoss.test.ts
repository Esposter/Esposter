import type { Enemy } from "#src/models/enemy/Enemy";

import { EnemyFamily } from "#src/models/enemy/EnemyFamily";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { PoiseType } from "#src/models/enemy/PoiseType";
import { createElementalState } from "#src/services/combat/aura/createElementalState";
import { describe } from "vitest";

// A boss in the chase with every field made up, and the fields given over it
export const createTestBoss = (overrides: Partial<Enemy> = {}): Enemy => ({
  attackCooldownSeconds: 0,
  campId: "campId",
  droppedThresholdCount: 0,
  elementalNodePulsesLeft: 0,
  elementalReactions: [],
  elementalState: createElementalState(),
  enemyFamily: EnemyFamily.EnemiesOfNote,
  enemyKindId: EnemyKindId.StormterrorDvalin,
  heading: 0,
  health: 1,
  hitSeconds: Infinity,
  home: { x: 0, z: 0 },
  id: "id",
  internalCooldownMap: new Map(),
  isEnraged: false,
  level: 1,
  maxHealth: 1,
  moondriftHarmonyHits: [],
  moveIndex: 0,
  patrol: [],
  patrolIndex: 0,
  poise: 1,
  poiseBrokenSeconds: 0,
  position: { x: 0, z: 0 },
  state: EnemyState.Chase,
  stateSeconds: 0,
  statuses: [],
  traits: { energyDrops: [], poiseType: PoiseType.Boss },
  ...overrides,
});

describe.todo("createTestBoss");
