import type { AttackTag } from "#src/models/combat/AttackTag";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEventKind } from "#src/models/kit/KitEventKind";
import type { Element } from "#src/models/shared/Element";

// A hit landed on an enemy: the attack tag of the strike that landed it, the element it was dealt as where it deals
// One, and the combatant that dealt it
export interface KitEnemyHitEvent {
  attackTag?: AttackTag | undefined;
  element?: Element | undefined;
  enemy: Enemy;
  kind: typeof KitEventKind.EnemyHit;
  striker: Combatant;
}
