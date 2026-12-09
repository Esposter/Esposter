import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { stepKitBubble } from "#src/services/kit/effects/stepKitBubble";
import { stepKitField } from "#src/services/kit/effects/stepKitField";
import { stepKitNightsoul } from "#src/services/kit/effects/stepKitNightsoul";
import { stepKitShield } from "#src/services/kit/effects/stepKitShield";
import { stepKitSummon } from "#src/services/kit/effects/stepKitSummon";
import { stepKitTaunt } from "#src/services/kit/effects/stepKitTaunt";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { runDownSeconds } from "#src/services/runDownSeconds";

// The strike an effect lands as it ends, if it lands one: a taunt's, a bubble's or a shield's explosion, a shield's
// From the body on the field
const endKitEffect = (effect: KitEffect, { body }: KitContext): KitStrike | undefined => {
  if (effect.kind === KitEffectKind.Taunt) return stepKitTaunt(effect);
  if (effect.kind === KitEffectKind.Bubble) return stepKitBubble(effect);
  if (effect.kind === KitEffectKind.Shield) return stepKitShield(effect, body.position);
  return undefined;
};
// The effects on the team run on by a step, written in place in three walks: each effect's seconds run down and a
// Stance's held seconds run up, then each field's schedule runs on, then the summons land their hits and the taunts,
// Bubbles and shields that end explode. A field's tick reads the world's combat state, and an effect a tick adds starts
// At its full seconds and is stepped by the last walk. A summon its kit or a swap ended before the step lands nothing
// In it, as gcsim's ticks check that their summon still stands: Durin's Dragon recast over (durin/burst.go:111), Yae
// Miko's Totems destroyed (yaemiko/kitsune.go:55) and Klee's sparks on a swap (klee/burst.go:59, 131), at v2.47.2
// (MIT). The last walk also drops the effects that have run out, by reassigning the list without them once it is done.
// The step's lists start here: the strikes the summons land and the explosions go into the context's strikes, and the
// Effects that ran out into its expired effects
export const stepKitEffects = (stepSeconds: number, context: KitContext): void => {
  const { body, expiredEffects, kitEffectState, strikes } = context;
  strikes.length = 0;
  expiredEffects.length = 0;
  for (const effect of kitEffectState.effects) {
    effect.secondsRemaining = runDownSeconds(effect.secondsRemaining, stepSeconds);
    if (effect.kind === KitEffectKind.Stance) effect.elapsedSeconds += stepSeconds;
  }
  for (const effect of kitEffectState.effects)
    if (effect.kind === KitEffectKind.Field) stepKitField(effect, stepSeconds, context);
  // A tick may have written a new list, which the last walk steps and drops from
  const { effects } = kitEffectState;
  let keptCount = 0;
  for (const effect of effects) {
    if (effect.kind !== KitEffectKind.Summon) {
      const strike = endKitEffect(effect, context);
      if (strike) strikes.push(strike);
    }
    // A summon whose seconds had run out before the step, ended by its kit or a swap, lands nothing more
    else if (effect.secondsRemaining + stepSeconds > 0)
      stepKitSummon(effect, stepSeconds, body.position, strikes, context);
    if (effect.secondsRemaining > 0) effects[keptCount++] = effect;
    else expiredEffects.push(effect);
  }
  if (keptCount < effects.length) kitEffectState.effects = effects.slice(0, keptCount);
  for (const event of stepKitNightsoul(stepSeconds, kitEffectState)) emitKitEvent(event, context);
};
