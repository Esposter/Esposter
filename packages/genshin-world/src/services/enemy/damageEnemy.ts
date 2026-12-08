import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyHit } from "#src/models/enemy/EnemyHit";
import type { EnergyDrop } from "#src/models/enemy/EnergyDrop";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { checkIsEnemyShieldBroken } from "#src/services/enemy/checkIsEnemyShieldBroken";
import { checkIsEnemyStrikable } from "#src/services/enemy/checkIsEnemyStrikable";
import { PoiseTypeSettingsMap } from "#src/services/enemy/PoiseTypeSettingsMap";
import { setEnemyState } from "#src/services/enemy/setEnemyState";

// A hit combat lands on an enemy, written into it in place. A shield it holds takes the damage first, and the rest
// Falls on its health, where the energy of every threshold it falls to is dropped, each once for the enemy's life
// However it is healed. A hit on a broken poise, or one that breaks it or the shield, staggers it, and any other hit
// Sets an unengaged enemy on its attacker. A returning or dead enemy is immune, and any other hit restarts the seconds
// Since the enemy was last hit. It returns the energy the hit dropped
export const damageEnemy = (enemy: Enemy, { damage, poiseDamage }: EnemyHit): EnergyDrop[] => {
  if (!checkIsEnemyStrikable(enemy)) return [];
  enemy.hitSeconds = 0;
  const { energyDrops, furyHealthPercent, poiseType } = enemy.traits;
  const shieldTakenDamage = enemy.shield ? Math.min(enemy.shield.health, damage) : 0;
  if (enemy.shield) enemy.shield.health -= shieldTakenDamage;
  const isShieldBroken = checkIsEnemyShieldBroken(enemy) && shieldTakenDamage > 0;
  enemy.health = Math.max(0, enemy.health - (damage - shieldTakenDamage));
  const healthPercent = (enemy.health / enemy.maxHealth) * 100;
  const droppedEnergy: EnergyDrop[] = [];
  for (const energyDrop of energyDrops.slice(enemy.droppedThresholdCount)) {
    if (healthPercent > energyDrop.healthPercent) break;
    droppedEnergy.push(energyDrop);
    enemy.droppedThresholdCount += 1;
  }
  // A boss's Fury bar fills at its share of health, and the boss enrages from then on
  if (furyHealthPercent !== undefined && healthPercent <= furyHealthPercent) enemy.isEnraged = true;

  if (enemy.health === 0) {
    setEnemyState(enemy, EnemyState.Dead);
    return droppedEnergy;
  }

  const { endurance, resetSeconds } = PoiseTypeSettingsMap[poiseType];
  const isPoiseBroken = enemy.poiseBrokenSeconds > 0;
  if (!isPoiseBroken) enemy.poise = Math.max(0, enemy.poise - poiseDamage * endurance);
  if (isPoiseBroken || enemy.poise === 0 || isShieldBroken) {
    if (!isPoiseBroken) enemy.poiseBrokenSeconds = resetSeconds;
    setEnemyState(enemy, EnemyState.Stagger);
  } else if (enemy.state === EnemyState.Alert || enemy.state === EnemyState.Idle)
    setEnemyState(enemy, EnemyState.Chase);
  return droppedEnergy;
};
