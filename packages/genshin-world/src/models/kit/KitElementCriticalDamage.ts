import type { Element } from "#src/models/shared/Element";
import type { KitEffectKind } from "#src/services/kit/KitEffectKind";

// A CRIT DMG bonus on one character's strikes of one element, added to the CRIT DMG each of them is priced from, for
// The seconds left of it. A source names the effect that gives it, so one effect's restart leaves another's standing
export interface KitElementCriticalDamage {
  amount: number;
  characterId: number;
  element: Element;
  kind: typeof KitEffectKind.ElementCriticalDamage;
  secondsRemaining: number;
  source?: string;
}
