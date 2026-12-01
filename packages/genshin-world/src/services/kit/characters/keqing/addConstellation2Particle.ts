import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Element } from "#src/models/shared/Element";
import { checkIsEnemyAffectedByElement } from "#src/services/combat/aura/checkIsEnemyAffectedByElement";
import {
  CONSTELLATION_2_CHANCE,
  CONSTELLATION_2_COOLDOWN_ID,
  CONSTELLATION_2_COOLDOWN_SECONDS,
  CONSTELLATION_2_PARTICLE_DELAY_ID,
  CONSTELLATION_2_PARTICLE_DELAY_SECONDS,
} from "#src/services/kit/characters/keqing/constants";
import { CONSTELLATION_2 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { delayKitEnergy } from "#src/services/kit/effects/delayKitEnergy";

// Constellation 2's particle from a normal or charged attack's hit, read once the hit has landed as gcsim's attack
// Callback reads it: the enemy must be under Electro, the cooldown must have run out, and then the roll must pass
export const addConstellation2Particle = (
  { kitEffectState, random }: KitContext,
  { combatant: { characterId, constellationCount } }: KitStrike,
  enemy: Enemy,
): void => {
  if (
    constellationCount < CONSTELLATION_2 ||
    !checkIsEnemyAffectedByElement(enemy, Element.Electro) ||
    checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_2_COOLDOWN_ID) ||
    random() >= CONSTELLATION_2_CHANCE
  )
    return;
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_2_COOLDOWN_ID,
    secondsRemaining: CONSTELLATION_2_COOLDOWN_SECONDS,
  });
  delayKitEnergy(kitEffectState, characterId, {
    energy: 1,
    id: CONSTELLATION_2_PARTICLE_DELAY_ID,
    seconds: CONSTELLATION_2_PARTICLE_DELAY_SECONDS,
  });
};
