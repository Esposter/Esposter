import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { Except } from "type-fest";

import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const buffKitMember = (
  kitEffectState: KitEffectState,
  characterId: number,
  buff: Except<KitBuff, "characterId" | "kind">,
): void => {
  addKitEffect(kitEffectState, { characterId, kind: KitEffectKind.Buff, ...buff });
};
