import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitEffectKind } from "#src/services/kit/KitEffectKind";

// An entity placed where its character cast it that draws the enemies' strikes while it stands, with the health they
// Take from it, and which explodes once, if it explodes, when its seconds run out or its health is gone. The explosion
// Is priced by the combatant that cast it, as it stood then
export interface KitTaunt {
  body: KitBody;
  combatant: Combatant;
  explosion?: KitHit;
  health: number;
  kind: typeof KitEffectKind.Taunt;
  secondsRemaining: number;
}
