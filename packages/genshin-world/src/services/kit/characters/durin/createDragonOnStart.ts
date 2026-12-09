import type { KitAction } from "#src/models/kit/KitAction";
import type { KitHit } from "#src/models/kit/KitHit";

import { AttackTag } from "#src/models/combat/AttackTag";
import { DRAGON_SUMMON_ID } from "#src/services/kit/characters/durin/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// A burst's Dragon, cast on its target, ends the one of the same character, and its DoT ticks on its schedule. The
// Record holds gcsim's (MIT) durin/burst.go ticks: the white burst's 20 on the primary target and the black's 16, each
// 1U of Pyro with no poise, each rounded up to a whole frame with its travel after it
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/durin
export const createDragonOnStart =
  (hits: KitHit[]): KitAction["onStart"] =>
  ({ activeCombatant: combatant, body, kitEffectState }, target) => {
    for (const effect of kitEffectState.effects)
      if (
        effect.kind === KitEffectKind.Summon &&
        effect.id === DRAGON_SUMMON_ID &&
        effect.combatant.characterId === combatant.characterId
      )
        effect.secondsRemaining = 0;
    castKitSummon(kitEffectState, target ? createKitBody(target.position) : body, combatant, hits, {
      attackTag: AttackTag.ElementalBurst,
      id: DRAGON_SUMMON_ID,
    });
  };
