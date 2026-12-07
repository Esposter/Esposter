import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitContext } from "#src/models/kit/KitContext";

import {
  BLIND_SPOT_APPEARANCE_FRAMES,
  BLIND_SPOT_HALF_ANGLE,
  BLIND_SPOT_POINTS,
  NIGHTSOUL_BLESSING_SECONDS,
  NIGHTSOUL_MAXIMUM,
} from "#src/services/kit/characters/kinich/constants";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { generateKitNightsoulPoints } from "#src/services/kit/effects/generateKitNightsoulPoints";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { computeGroundDistance } from "genshin-engine/pure";

// The blind spot lies a quarter turn either side of Kinich's bearing from the enemy his press turns to, on the side the
// Random source draws, as gcsim's createBlindSpot does, at the distance he stands from it. Its circle is the chord of
// Its window, which Kinich's body must stand within on the frame the blind spot is due, or any frame after it until it
// Is filled
export const castBlindSpot = (context: KitContext, target: Enemy) => {
  const {
    activeCombatant: { characterId },
    body,
    kitEffectState,
    random,
  } = context;
  const { x, z } = target.position;
  const distance = computeGroundDistance(body.position, target.position);
  const bearing = Math.atan2(body.position.x - x, body.position.z - z);
  const side = Math.floor(random() * 2) * 2 - 1;
  const centreAngle = bearing + (side * Math.PI) / 2;
  const blindSpot = castKitField(
    kitEffectState,
    characterId,
    { x: x + distance * Math.sin(centreAngle), z: z + distance * Math.cos(centreAngle) },
    {
      nextTickSeconds: toKitSeconds(BLIND_SPOT_APPEARANCE_FRAMES),
      onTick: (tickContext) => {
        // A field no longer on the team gives nothing, and neither does a body that is not Kinich's standing in it
        if (
          !tickContext.kitEffectState.effects.includes(blindSpot) ||
          tickContext.activeCombatant.characterId !== characterId
        )
          return;
        generateKitNightsoulPoints(tickContext, BLIND_SPOT_POINTS, NIGHTSOUL_MAXIMUM, characterId);
        removeKitEffects(tickContext.kitEffectState, (effect) => effect === blindSpot);
      },
      radius: 2 * distance * Math.sin(BLIND_SPOT_HALF_ANGLE / 2),
      secondsRemaining: NIGHTSOUL_BLESSING_SECONDS,
      tickIntervalSeconds: toKitSeconds(1),
    },
  );
};
