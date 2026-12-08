import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { GroundPoint } from "genshin-engine";

import { EnemyEvent } from "#src/models/enemy/EnemyEvent";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { computeAvailableMoveIndex } from "#src/services/bosses/computeAvailableMoveIndex";
import { checkHasArrivedWalking } from "#src/services/enemy/checkHasArrivedWalking";
import {
  ENEMY_AGGRO_RANGE,
  ENEMY_ALERT_SECONDS,
  ENEMY_ATTACK_COOLDOWN_SECONDS,
  ENEMY_ATTACK_RANGE,
  ENEMY_ATTACK_REACH,
  ENEMY_DEATH_SECONDS,
  ENEMY_LEASH_DISTANCE,
  ENEMY_RECOVERY_SECONDS,
  ENEMY_RUN_SPEED,
  ENEMY_STAGGER_SECONDS,
  ENEMY_WALK_SPEED,
  ENEMY_WINDUP_SECONDS,
} from "#src/services/enemy/constants";
import { face } from "#src/services/enemy/face";
import { getMove } from "#src/services/enemy/getMove";
import { PoiseTypeSettingsMap } from "#src/services/enemy/PoiseTypeSettingsMap";
import { setEnemyState } from "#src/services/enemy/setEnemyState";
import { stepPoise } from "#src/services/enemy/stepPoise";
import { runDownSeconds } from "#src/services/runDownSeconds";
import { exhaustiveGuard } from "@esposter/shared";
import { computeGroundDistance } from "genshin-engine";

// One fixed step of an enemy's AI, toward a target on the ground or none when nothing is there to fight, written into
// The enemy in place. It returns what the world acts on: a strike that reached its target, or a death that has passed.
// A boss passes its moves, which it makes in turn, so each windup and recovery lasts its own move's seconds
export const stepEnemy = (
  enemy: Enemy,
  target: GroundPoint | undefined,
  stepSeconds: number,
  moves: readonly BossMove[] = [],
): EnemyEvent | undefined => {
  enemy.hitSeconds += stepSeconds;
  enemy.stateSeconds += stepSeconds;
  let hasRunOut = false;
  for (const status of enemy.statuses) {
    status.secondsRemaining = runDownSeconds(status.secondsRemaining, stepSeconds);
    hasRunOut ||= !(status.secondsRemaining > 0);
  }
  if (hasRunOut) enemy.statuses = enemy.statuses.filter(({ secondsRemaining }) => secondsRemaining > 0);
  enemy.attackCooldownSeconds = Math.max(0, runDownSeconds(enemy.attackCooldownSeconds, stepSeconds));
  if (enemy.state !== EnemyState.Dead) stepPoise(enemy, stepSeconds);

  switch (enemy.state) {
    case EnemyState.Alert:
      if (target) face(enemy, target);
      if (enemy.stateSeconds >= ENEMY_ALERT_SECONDS) setEnemyState(enemy, EnemyState.Chase);
      return undefined;
    case EnemyState.Chase: {
      if (!target || computeGroundDistance(enemy.home, enemy.position) > ENEMY_LEASH_DISTANCE) {
        setEnemyState(enemy, EnemyState.Return);
        return undefined;
      }

      const targetDistance = computeGroundDistance(target, enemy.position);
      if (targetDistance > ENEMY_ATTACK_RANGE)
        checkHasArrivedWalking(
          enemy,
          target,
          Math.min(ENEMY_RUN_SPEED * stepSeconds, targetDistance - ENEMY_ATTACK_RANGE),
        );
      else {
        face(enemy, target);
        // The move wound up is the next one its phase makes, so an enraged boss does not wind up a normal move
        if (enemy.attackCooldownSeconds === 0) {
          if (moves.length > 0) enemy.moveIndex = computeAvailableMoveIndex(enemy, moves, enemy.moveIndex);
          setEnemyState(enemy, EnemyState.Windup);
        }
      }
      return undefined;
    }
    case EnemyState.Dead:
      // The death passes on the one step that crosses its length
      return enemy.stateSeconds >= ENEMY_DEATH_SECONDS && enemy.stateSeconds - stepSeconds < ENEMY_DEATH_SECONDS
        ? EnemyEvent.Defeated
        : undefined;
    case EnemyState.Idle: {
      if (target && computeGroundDistance(target, enemy.position) <= ENEMY_AGGRO_RANGE) {
        face(enemy, target);
        setEnemyState(enemy, EnemyState.Alert);
        return undefined;
      }

      const patrolPoint = enemy.patrol[enemy.patrolIndex];
      if (patrolPoint && checkHasArrivedWalking(enemy, patrolPoint, ENEMY_WALK_SPEED * stepSeconds))
        enemy.patrolIndex = (enemy.patrolIndex + 1) % enemy.patrol.length;
      return undefined;
    }
    case EnemyState.Recovery:
      if (enemy.stateSeconds >= (getMove(enemy, moves)?.recoverySeconds ?? ENEMY_RECOVERY_SECONDS)) {
        if (moves.length > 0) enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
        enemy.attackCooldownSeconds = ENEMY_ATTACK_COOLDOWN_SECONDS;
        setEnemyState(enemy, EnemyState.Chase);
      }
      return undefined;
    case EnemyState.Return:
      // Home, it is healed, its Fury spent, and its shield and poise restored, as the game heals an enemy that gives up
      if (checkHasArrivedWalking(enemy, enemy.home, ENEMY_RUN_SPEED * stepSeconds)) {
        enemy.health = enemy.maxHealth;
        enemy.isEnraged = false;
        if (enemy.shield) enemy.shield.health = enemy.shield.maxHealth;
        enemy.poise = PoiseTypeSettingsMap[enemy.traits.poiseType].length;
        enemy.poiseBrokenSeconds = 0;
        setEnemyState(enemy, EnemyState.Idle);
      }
      return undefined;
    case EnemyState.Stagger:
      if (enemy.stateSeconds >= ENEMY_STAGGER_SECONDS) {
        if (enemy.shield) enemy.shield.health = enemy.shield.maxHealth;
        setEnemyState(enemy, EnemyState.Chase);
      }
      return undefined;
    case EnemyState.Windup: {
      if (target) face(enemy, target);
      const move = getMove(enemy, moves);
      if (enemy.stateSeconds < (move?.windupSeconds ?? ENEMY_WINDUP_SECONDS)) return undefined;
      setEnemyState(enemy, EnemyState.Recovery);
      if (!target || computeGroundDistance(target, enemy.position) > ENEMY_ATTACK_REACH) return undefined;
      // A hit that locks the boss onto its target enrages it
      if (move?.locksOnHit) enemy.isEnraged = true;
      return EnemyEvent.Strike;
    }
    default:
      return exhaustiveGuard(enemy.state);
  }
};
