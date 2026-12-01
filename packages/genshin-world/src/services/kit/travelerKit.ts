import type { KitBehaviour } from "#src/models/kit/KitBehaviour";

import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { checkIsAnemoTraveler } from "#src/services/kit/checkIsAnemoTraveler";

// The Anemo set's constellations, which apply only while her statue is Anemo. The Traveler's kit is also the kit of
// Every Character without a module of its own, so each reads her id as well

// The Traveler's behaviour: her skill's hit deals the element of the statue she resonated with last.
// It does not deal the Anemo her record names, and her burst's hit already deals her wielder's, since it names none.
// Her strikes, charged attack and plunges are her record's alone.
// The Anemo set's Constellation 2 raises her Energy Recharge by 16%.
// Its Constellation 6 lowers the Anemo RES of an enemy her burst strikes by 20% for 10 seconds.
// It also lowers the RES of the element an Elemental Absorption took, which is not built.
// A hit's status hook is given no enemy or reaction to read that element from.
// Not built: the Anemo set's Constellation 1, a pull of opponents, and its Constellation 4.
// That is the DMG she takes reduced while she casts Palm Vortex, which no hook reads.
// The other sets' constellations need the element-specific skills and bursts the record does not model.
export const createTravelerKitBehaviour = (): KitBehaviour => ({
  burst: {
    hits: [
      {
        enemyStatus: (combatant) =>
          checkIsAnemoTraveler(combatant, 6)
            ? {
                damageTakenBonus: 0,
                id: "traveler-constellation-6-anemo-resistance",
                resistanceReduction: { [Element.Anemo]: 0.2 },
                secondsRemaining: 10,
              }
            : undefined,
      },
    ],
  },
  getPassiveBonuses: (combatant) =>
    checkIsAnemoTraveler(combatant, 2) ? [{ amount: 0.16, attribute: Attribute.EnergyRecharge }] : [],
  skill: { hits: [{ isTakingWielderElement: true }] },
});
