import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitShield } from "#src/models/kit/KitShield";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is a shield with seconds left: one a strike on the character on the field is taken by, until its
// Health is spent, which ends it
export const checkIsKitShieldLive = (effect: KitEffect): effect is KitShield =>
  effect.kind === KitEffectKind.Shield && effect.secondsRemaining > 0;
