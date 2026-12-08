import type { JahodaElementEffects } from "#src/models/kit/characters/jahoda/JahodaElementEffects";
import type { Element } from "#src/models/shared/Element";

import { NO_ELEMENT_EFFECTS } from "#src/services/kit/characters/jahoda/constants";
import { getElementEffects } from "#src/services/kit/characters/jahoda/getElementEffects";
import { getMostCommonElement } from "#src/services/kit/characters/jahoda/getMostCommonElement";

// Measured: gcsim (MIT, v2.47.2) jahoda/asc.go and cons.go. Ascension 1 reads the team's most common element of the
// Four, the first of them in gcsim's order on a tie, and its effect: Pyro scales the robots' damage, Hydro the heals,
// Electro adds a robot, and Cryo shortens the robots' interval. At Ascendant Gleam, Constellation 2 gives the team's
// Second most common element that same effect. Constellation 4 gives her 4 energy each time a robot absorbs an element,
// And Ascension 4 gives the active character Elemental Mastery each time she heals above 70% of her health
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/jahoda/asc.go
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/jahoda/cons.go
const JAHODA_ASCENSION_1 = 1;
export const JAHODA_ASCENSION_4 = 4;
export const JAHODA_ASCENSION_4_ELEMENTAL_MASTERY = 100;
export const JAHODA_ASCENSION_4_SECONDS = 6;
export const JAHODA_ASCENSION_4_SOURCE = "jahoda-ascension-4";
// Constellations 2 and 4 are read here. Constellation 1's bounce is a Meowball's own hit, built in jahodaKit.ts, and
// Constellation 6 is built there too
const JAHODA_CONSTELLATION_2 = 2;
const JAHODA_CONSTELLATION_4 = 4;
export const JAHODA_CONSTELLATION_6_SOURCE = "jahoda-constellation-6";
const CONSTELLATION_4_ENERGY = 4;
// The effects the team's elements give her robots and heals. Ascension 1 gives the most common element its effect, and
// At Ascendant Gleam Constellation 2 gives the second most common one its effect too. The two are different elements,
// So their effects touch different stats and add up
export const getJahodaElementEffects = (
  ascension: number,
  constellationCount: number,
  isAscendantGleam: boolean,
  deployedElements: readonly (Element | undefined)[],
): JahodaElementEffects => {
  if (ascension < JAHODA_ASCENSION_1) return NO_ELEMENT_EFFECTS;
  const mostCommonElement = getMostCommonElement(deployedElements);
  const secondMostCommonElement =
    constellationCount >= JAHODA_CONSTELLATION_2 && isAscendantGleam
      ? getMostCommonElement(deployedElements, mostCommonElement)
      : undefined;
  const first = getElementEffects(mostCommonElement);
  const second = getElementEffects(secondMostCommonElement);
  return {
    damageMultiplier: first.damageMultiplier * second.damageMultiplier,
    extraRobots: first.extraRobots + second.extraRobots,
    healMultiplier: first.healMultiplier * second.healMultiplier,
    intervalMultiplier: first.intervalMultiplier * second.intervalMultiplier,
  };
};
// The energy Constellation 4 gives her each time a robot absorbs an element, from her constellations as they stand
export const getJahodaConstellationFourEnergy = (constellationCount: number): number =>
  constellationCount < JAHODA_CONSTELLATION_4 ? 0 : CONSTELLATION_4_ENERGY;
