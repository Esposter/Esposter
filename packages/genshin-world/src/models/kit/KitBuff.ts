import type { Attribute } from "#src/models/character/Attribute";
import type { KitSwapEndable } from "#src/models/kit/KitSwapEndable";
import type { KitEffectKind } from "#src/services/kit/KitEffectKind";

// A stat bonus on a character, added to what its hits are priced from, for the seconds left of it. A source names the
// Effect that gives it when one effect gives the same attribute as another beside it, so each restarts only its own
export interface KitBuff extends KitSwapEndable {
  amount: number;
  attribute: Attribute;
  characterId: number;
  kind: typeof KitEffectKind.Buff;
  secondsRemaining: number;
  source?: string;
}
