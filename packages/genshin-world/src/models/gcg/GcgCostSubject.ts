import type { GcgCard } from "#src/models/gcg/GcgCard";
import type { GcgCost } from "#src/models/gcg/GcgCost";
import type { GcgSkill } from "#src/models/gcg/GcgSkill";
import type { Element } from "#src/models/shared/Element";

// What a cost is paid for: the skill a character uses or the card played, at most one of them named, the costs still to
// Pay after the reductions so far, and the element of the character paying, which its Matching dice follow. A switch
// Names the character it brings in, so the cards attached to that character reduce it too
export interface GcgCostSubject {
  card?: GcgCard | undefined;
  costs: GcgCost[];
  element: Element;
  skill?: GcgSkill | undefined;
  switchTo?: number;
}
