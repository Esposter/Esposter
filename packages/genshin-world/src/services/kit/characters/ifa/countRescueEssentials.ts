import {
  RESCUE_ESSENTIALS_CONSTELLATION_2_CAP_INCREASE,
  RESCUE_ESSENTIALS_CONSTELLATION_2_MULTIPLIER,
  RESCUE_ESSENTIALS_CONSTELLATION_2_THRESHOLD,
} from "#src/services/kit/characters/ifa/constants";
import { RESCUE_ESSENTIALS_CAP } from "#src/services/kit/constants";

// The Rescue Essentials the party's points give her: from Constellation 2, the points above 60 count three times over,
// And the cap is 50 higher, as gcsim's c2BonusPoints and c2CapIncrease (cons.go, lines 29 to 45) give them
export const countRescueEssentials = (constellationCount: number, partyPoints: number): number => {
  if (constellationCount < 2) return Math.min(partyPoints, RESCUE_ESSENTIALS_CAP);
  const counted =
    partyPoints +
    Math.max(partyPoints - RESCUE_ESSENTIALS_CONSTELLATION_2_THRESHOLD, 0) *
      RESCUE_ESSENTIALS_CONSTELLATION_2_MULTIPLIER;
  return Math.min(counted, RESCUE_ESSENTIALS_CAP + RESCUE_ESSENTIALS_CONSTELLATION_2_CAP_INCREASE);
};
