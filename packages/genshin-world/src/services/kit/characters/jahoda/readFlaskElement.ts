import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { Element } from "#src/models/shared/Element";

import { Elements } from "#src/models/shared/Element";
import { FLASK_ABSORBED_STATUS_PREFIX } from "#src/services/kit/characters/jahoda/constants";

export const readFlaskElement = (kitEffectState: KitEffectState, characterId: number): Element | undefined =>
  Elements.find((element) =>
    kitEffectState.effects.some(
      (effect) =>
        effect.kind === "status" &&
        effect.characterId === characterId &&
        effect.id === `${FLASK_ABSORBED_STATUS_PREFIX}${element}`,
    ),
  );
