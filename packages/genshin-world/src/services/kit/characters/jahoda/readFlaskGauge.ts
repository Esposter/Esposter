import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { FLASK_GAUGE_STATUS_ID } from "#src/services/kit/characters/jahoda/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const readFlaskGauge = (kitEffectState: KitEffectState, characterId: number): number =>
  kitEffectState.effects.reduce(
    (gauge, effect) =>
      effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === FLASK_GAUGE_STATUS_ID
        ? (effect.stacks ?? 0)
        : gauge,
    0,
  );
