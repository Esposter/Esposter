import type { JahodaElementEffects } from "#src/models/kit/characters/jahoda/JahodaElementEffects";

import { Element } from "#src/models/shared/Element";

export const ASCENSION_1_DAMAGE_MULTIPLIER = 1.3;
export const ASCENSION_1_ELEMENT_PRIORITY: readonly Element[] = [
  Element.Pyro,
  Element.Hydro,
  Element.Electro,
  Element.Cryo,
];
export const ASCENSION_1_EXTRA_ROBOTS = 1;
export const ASCENSION_1_HEAL_MULTIPLIER = 1.2;
export const ASCENSION_1_INTERVAL_MULTIPLIER = 0.9;
export const FLASK_ABSORBED_STATUS_PREFIX = "jahoda-flask-absorbed-";
export const FLASK_GAUGE_STATUS_ID = "jahoda-flask-gauge";
export const MEOWBALL_FIELD_ID = "jahoda-meowball";
export const NO_ELEMENT_EFFECTS: JahodaElementEffects = {
  damageMultiplier: 1,
  extraRobots: 0,
  healMultiplier: 1,
  intervalMultiplier: 1,
};
