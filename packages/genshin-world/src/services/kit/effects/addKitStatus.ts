import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitStatus } from "#src/models/kit/KitStatus";
import type { Except } from "type-fest";

import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const addKitStatus = (
  kitEffectState: KitEffectState,
  characterId: number,
  status: Except<KitStatus, "characterId" | "kind">,
): void => {
  addKitEffect(kitEffectState, { characterId, kind: KitEffectKind.Status, ...status });
};
