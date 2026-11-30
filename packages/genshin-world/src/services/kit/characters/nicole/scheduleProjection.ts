import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitEnemyHitEvent } from "#src/models/kit/KitEnemyHitEvent";
import type { KitHitbox } from "#src/models/kit/KitHitbox";

import { PROJECTION_FRAMES, PROJECTION_HIT_AREA } from "#src/services/kit/characters/nicole/constants";
import { checkIsKitSecretRite } from "#src/services/kit/checkIsKitSecretRite";
import { checkIsKitHexerei } from "#src/services/kit/countKitHexereiMembers";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { strikeKitEnemies } from "#src/services/kit/strikeKitEnemies";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// Schedules a projection of a hit onto the enemy it struck, landing 30 frames on as gcsim's projectionHitmark does. It
// Deals The striker's element and prices the Hexerei bonus at its tick
export const scheduleProjection = (
  kitEffectState: KitEffectState,
  nicole: Combatant,
  event: KitEnemyHitEvent,
  talentMultiplier: number,
  hitbox: KitHitbox,
): void => {
  scheduleKitTask(kitEffectState, nicole.characterId, toKitSeconds(PROJECTION_FRAMES), (tick) => {
    // The Hexerei projection bonus, gcsim's hexereiOnProjection: three times her attack when she and the projected
    // Character are Hexerei and two or more Hexerei are deployed
    const { attack } = getBuffedCombatant(
      nicole,
      tick.kitEffectState.effects,
      tick.party,
      tick.characterIdCombatantMap,
    ).attributes;
    const flatDamage =
      checkIsKitHexerei(nicole.characterId) &&
      checkIsKitHexerei(event.striker.characterId) &&
      checkIsKitSecretRite(getDeployedCharacterIds(tick.party))
        ? attack * 3
        : 0;
    strikeKitEnemies(
      [
        {
          body: tick.body,
          combatant: event.striker,
          hit: {
            additiveBaseDamageBonus: () => flatDamage,
            element: event.striker.element,
            hitArea: PROJECTION_HIT_AREA,
            hitmarkSeconds: 0,
            poiseDamage: 0,
            talentMultiplier,
          },
          hitbox,
          target: event.enemy,
        },
      ],
      tick,
    );
  });
};
