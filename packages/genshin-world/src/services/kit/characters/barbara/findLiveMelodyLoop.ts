import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitField } from "#src/models/kit/KitField";

import { MELODY_LOOP_TICK_INTERVAL_SECONDS } from "#src/services/kit/characters/barbara/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The Melody Loop the striker cast that stands on the team: a field it cast that ticks on the loop's interval, which
// Its burst's single heal does not
export const findLiveMelodyLoop = (striker: Combatant, effects: readonly KitEffect[]): KitField | undefined =>
  effects.find(
    (effect): effect is KitField =>
      effect.kind === KitEffectKind.Field &&
      effect.characterId === striker.characterId &&
      effect.tickIntervalSeconds === MELODY_LOOP_TICK_INTERVAL_SECONDS &&
      effect.secondsRemaining > 0,
  );
