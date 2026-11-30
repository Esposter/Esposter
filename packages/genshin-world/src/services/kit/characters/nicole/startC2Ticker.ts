import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import { checkIsUpgraded } from "#src/services/kit/characters/nicole/checkIsUpgraded";
import {
  CONSTELLATION_2_HITBOX,
  CONSTELLATION_2_RES_REDUCTION,
  CONSTELLATION_2_SOURCE,
  CONSTELLATION_2_STATUS_SECONDS,
  CONSTELLATION_2_TICK_SECONDS,
  CONSTELLATION_2_TICKER_ID,
} from "#src/services/kit/characters/nicole/constants";
import { checkIsInKitHitbox } from "#src/services/kit/checkIsInKitHitbox";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { ID_SEPARATOR } from "@esposter/shared";

// Starts the ticker of the second constellation for an upgraded character, which each 0.3 seconds lowers its element's
// RES by a Quarter on each enemy within 10 metres of the team, gcsim's c2Ticker. A newer upgrade of the character
// Replaces its ticker, And the ticker stops with the upgrade's own seconds
export const startC2Ticker = (
  kitEffectState: KitEffectState,
  nicoleCharacterId: number,
  characterId: number,
  seconds: number,
): void => {
  const id = `${CONSTELLATION_2_TICKER_ID}${ID_SEPARATOR}${characterId}`;
  castKitField(
    kitEffectState,
    nicoleCharacterId,
    { x: 0, z: 0 },
    {
      id,
      nextTickSeconds: 0,
      onTick: (tick) => {
        const element = tick.characterIdCombatantMap.get(characterId)?.element;
        if (element === undefined || !checkIsUpgraded(tick.kitEffectState.effects, characterId)) return;
        for (const enemy of tick.enemyMap.values())
          if (checkIsInKitHitbox(CONSTELLATION_2_HITBOX, tick.body.position, enemy.position))
            addEnemyStatus(enemy, {
              damageTakenBonus: 0,
              id: `${CONSTELLATION_2_SOURCE}${ID_SEPARATOR}${element}`,
              resistanceReduction: { [element]: CONSTELLATION_2_RES_REDUCTION },
              secondsRemaining: CONSTELLATION_2_STATUS_SECONDS,
            });
      },
      secondsRemaining: seconds,
      tickIntervalSeconds: CONSTELLATION_2_TICK_SECONDS,
    },
  );
};
