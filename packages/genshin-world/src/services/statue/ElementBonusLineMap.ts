import type { AttributeLine } from "#src/models/character/AttributeLine";

import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";

// The stat each element adds to the Traveler once Welkin Moon's Homecoming is done, as the wiki's Traveler page gives
// Them. Provisional until the game's table is published
export const ElementBonusLineMap: Readonly<Record<Element, AttributeLine>> = {
  [Element.Anemo]: { attribute: Attribute.CriticalRate, value: 0.1 },
  [Element.Cryo]: { attribute: Attribute.CriticalDamage, value: 0.2 },
  [Element.Dendro]: { attribute: Attribute.ElementalMastery, value: 60 },
  [Element.Electro]: { attribute: Attribute.EnergyRecharge, value: 0.2 },
  [Element.Geo]: { attribute: Attribute.DefensePercent, value: 0.2 },
  [Element.Hydro]: { attribute: Attribute.HealthPercent, value: 0.2 },
  [Element.Pyro]: { attribute: Attribute.AttackPercent, value: 0.2 },
};
