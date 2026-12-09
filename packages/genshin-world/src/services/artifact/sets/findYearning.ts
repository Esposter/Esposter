import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStatus } from "#src/models/kit/KitStatus";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The Yearning is the team's one, opened by whichever wearer's heal came first, so it is found among the team's effects
export const findYearning = (effects: readonly KitEffect[], yearningId: string): KitStatus | undefined =>
  effects.find((effect): effect is KitStatus => effect.kind === KitEffectKind.Status && effect.id === yearningId);
