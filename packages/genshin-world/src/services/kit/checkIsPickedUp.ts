import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitPickUp } from "#src/models/kit/KitPickUp";
import type { GroundPoint } from "genshin-engine";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { computeGroundDistance } from "genshin-engine";

// Whether a body standing where it stands picks up an effect: a pick-up that has not run out, may be picked up, and
// Lies within its radius of the body
export const checkIsPickedUp = (effect: KitEffect, body: GroundPoint): effect is KitPickUp =>
  effect.kind === KitEffectKind.PickUp &&
  effect.secondsRemaining > 0 &&
  effect.secondsRemaining <= effect.pickableSeconds &&
  computeGroundDistance(effect.position, body) <= effect.radius;
