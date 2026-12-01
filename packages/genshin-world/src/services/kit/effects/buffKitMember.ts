import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { Except } from "type-fest";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";

export const buffKitMember = (
  kitEffectState: KitEffectState,
  characterId: number,
  buff: Except<KitBuff, "characterId" | "kind">,
): void => {
  addKitEffect(kitEffectState, { characterId, kind: KitEffectKind.Buff, ...buff });
};
