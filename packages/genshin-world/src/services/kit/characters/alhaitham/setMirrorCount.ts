import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Element } from "#src/models/shared/Element";
import {
  HELD_UNTIL_SWAP_SECONDS,
  MIRROR_DECAY_FIELD_ID,
  MIRROR_STATUS_ID,
} from "#src/services/kit/characters/alhaitham/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Sets the Mirrors a character holds, with the Dendro infusion of its normal attacks, charged attack and plunges while
// It holds any. Zero ends the Mirrors, their decay and that infusion, as a swap or the burst's consumption does
export const setMirrorCount = (kitEffectState: KitEffectState, characterId: number, mirrors: number): void => {
  if (mirrors <= 0) {
    const status = findKitStatus(kitEffectState.effects, characterId, MIRROR_STATUS_ID);
    if (status) {
      status.stacks = 0;
      status.secondsRemaining = 0;
    }
    for (const effect of kitEffectState.effects) {
      if (
        effect.kind === KitEffectKind.Infusion &&
        effect.characterId === characterId &&
        effect.element === Element.Dendro
      )
        effect.secondsRemaining = 0;
      if (effect.kind === KitEffectKind.Field && effect.id === MIRROR_DECAY_FIELD_ID) effect.secondsRemaining = 0;
    }
    return;
  }
  addKitStatus(kitEffectState, characterId, {
    id: MIRROR_STATUS_ID,
    secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
    stacks: mirrors,
  });
  addKitEffect(kitEffectState, {
    characterId,
    element: Element.Dendro,
    kind: KitEffectKind.Infusion,
    secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
  });
};
