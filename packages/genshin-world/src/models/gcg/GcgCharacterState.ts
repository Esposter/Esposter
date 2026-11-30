import type { GcgAura } from "#src/models/gcg/GcgAura";
import type { GcgCharacter } from "#src/models/gcg/GcgCharacter";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";
import type { Element } from "#src/models/shared/Element";

// A character in one duel: the card it is, and what the duel holds for it: its HP, its energy toward its burst, its
// Aura, its shield points, whether a Frozen status keeps it from its skills until the round ends, whether it was
// Switched in and has not yet used a skill this round (so its next Normal Attack is a Plunging Attack), the cards
// Equipped to it, and the statuses it carries
export interface GcgCharacterState {
  aura: Element | GcgAura;
  character: GcgCharacter;
  energy: number;
  equipments: GcgZoneCard[];
  hp: number;
  isFrozen: boolean;
  isSwitchedIn?: boolean;
  shield: number;
  statuses: GcgZoneCard[];
}
