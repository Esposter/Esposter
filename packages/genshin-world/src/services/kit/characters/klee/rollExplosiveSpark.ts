import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import {
  EXPLOSIVE_SPARK_ASCENSION,
  EXPLOSIVE_SPARK_CHANCE,
  EXPLOSIVE_SPARK_COOLDOWN_ID,
  EXPLOSIVE_SPARK_COOLDOWN_SECONDS,
  EXPLOSIVE_SPARK_ID,
  EXPLOSIVE_SPARK_SECONDS,
} from "#src/services/kit/characters/klee/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";

// Each hit of her normal attacks or Jumpy Dumpty rolls for a spark once a strike of Klee's with Ascension 1 lands,
// Unless the roll is on cooldown, which the roll starts only when it passes
export const rollExplosiveSpark = ({ kitEffectState, random }: KitContext, { combatant }: KitStrike): void => {
  if (
    combatant.ascension < EXPLOSIVE_SPARK_ASCENSION ||
    checkHasKitStatus(kitEffectState.effects, combatant.characterId, EXPLOSIVE_SPARK_COOLDOWN_ID) ||
    random() >= EXPLOSIVE_SPARK_CHANCE
  )
    return;
  addKitStatus(kitEffectState, combatant.characterId, {
    id: EXPLOSIVE_SPARK_COOLDOWN_ID,
    secondsRemaining: EXPLOSIVE_SPARK_COOLDOWN_SECONDS,
  });
  // A spark already standing is not refreshed, as gcsim's status is not
  if (checkHasKitStatus(kitEffectState.effects, combatant.characterId, EXPLOSIVE_SPARK_ID)) return;
  addKitStatus(kitEffectState, combatant.characterId, {
    id: EXPLOSIVE_SPARK_ID,
    secondsRemaining: EXPLOSIVE_SPARK_SECONDS,
  });
};
