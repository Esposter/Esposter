import type { Element } from "#src/models/shared/Element";
import type { KitEffectKind } from "#src/services/kit/KitEffectKind";
import type { GroundPoint } from "genshin-engine";

// A Crystallize shard on the ground where a Crystallize dropped it, which the character on the field picks up by
// Walking within reach of it once it may be: the character that crystallized it, the element and health of the
// Crystallize shield it grants, and the seconds it lies, counted from the reaction
export interface KitCrystallizeShard {
  characterId: number;
  element: Element;
  health: number;
  kind: typeof KitEffectKind.CrystallizeShard;
  position: GroundPoint;
  secondsRemaining: number;
}
