import type { BossMove } from "#src/models/bosses/BossMove";

import { BossMovePhase } from "#src/models/bosses/BossMovePhase";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { Element } from "#src/models/shared/Element";
import { ENEMY_RECOVERY_SECONDS, ENEMY_WINDUP_SECONDS } from "#src/services/enemy/constants";

export const THUNDER_MANIFESTATION_ENEMY_KIND = EnemyKindId.ThunderManifestation;
// The Thunder Manifestation's attacks from its wiki page, in the order the page lists them: the five it makes while it
// Is not enraged, then the seven it makes once it is. Blink deals no damage, so it is not a move. It enrages when its
// Fury bar fills at the health share exported below, or when a Close-Range Detection or Shockwave hit locks it onto a
// Player, which is the move's locksOnHit. Slicing Storm is listed in both phases, so a name starts the copy its phase
// Makes. Homing Thunder Cage is a Lingering DoT with no stated interval, so no hit interval is set for it. PROVISIONAL:
// The wiki gives no timings, so each move's windup and recovery are the common enemies' until measured
export const THUNDER_MANIFESTATION_MOVES: BossMove[] = [
  {
    atkPercent: 16.6,
    element: Element.Electro,
    name: "Lightning Probes",
    phase: BossMovePhase.Normal,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 83.3,
    element: Element.Electro,
    locksOnHit: true,
    name: "Close-Range Detection",
    phase: BossMovePhase.Normal,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 43.3,
    element: Element.Electro,
    name: "Random Strikes",
    phase: BossMovePhase.Normal,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 27.7,
    element: Element.Electro,
    name: "Slicing Storm",
    phase: BossMovePhase.Normal,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 27.7,
    element: Element.Electro,
    locksOnHit: true,
    name: "Shockwave",
    phase: BossMovePhase.Normal,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 27.7,
    element: Element.Electro,
    name: "Slicing Storm",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 55.5,
    element: Element.Electro,
    name: "Thunderous Wingslash",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 100,
    element: Element.Electro,
    name: "Strifeful Lightning",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 28.8,
    element: Element.Electro,
    name: "Sundering Plumes",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 83.3,
    element: Element.Electro,
    name: "Dive Bomb",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 43.3,
    element: Element.Electro,
    name: "Torrential Descent",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
  {
    atkPercent: 27.7,
    element: Element.Electro,
    name: "Homing Thunder Cage",
    phase: BossMovePhase.Enraged,
    recoverySeconds: ENEMY_RECOVERY_SECONDS,
    windupSeconds: ENEMY_WINDUP_SECONDS,
  },
];
// The share of its health at which its Fury bar fills and it enrages, from its Strategy on the wiki
export const THUNDER_MANIFESTATION_FURY_HEALTH_PERCENT = 75;
// The share of its health at which its Shockwave turns full-arena, per its entry, whose mechanic is not yet run
export const THUNDER_MANIFESTATION_FULL_ARENA_SHOCKWAVE_HEALTH_PERCENT = 74;
// The hits it sustains before it releases its Shockwave, whose mechanic is not yet run
export const THUNDER_MANIFESTATION_SHOCKWAVE_HIT_COUNT = 10;
