// Seeds of Skandha, the status an enemy carries for the seconds left of it: All Schemes to Know marks each enemy it
// Strikes for 25 seconds, and a new mark restarts them, as gcsim's mark does. Tri-Karma Purification strikes the
// Enemies that carry it
export const SEEDS_OF_SKANDHA_STATUS_ID = "nahida-seeds-of-skandha";
export const SEEDS_OF_SKANDHA_SECONDS = 25;
// The marks a cast has given, kept as the stacks of a status on Nahida that each cast restarts when it starts. gcsim
// Resets its count at each cast and counts every enemy the cast strikes, marked already or not, up to eight
export const SEEDS_OF_SKANDHA_CAST_STATUS_ID = "nahida-seeds-of-skandha-cast";
export const SEEDS_OF_SKANDHA_CAST_SECONDS = 6;
export const SEEDS_OF_SKANDHA_LIMIT = 8;
// Each element's count in the team is clamped to two, as gcsim clamps its tallies
export const MAX_ELEMENT_COUNT = 2;
// Constellation 1's Shrine tally adds one to each of the Pyro, Hydro and Electro counts before the clamp, as gcsim's c1
// Does
export const CONSTELLATION_1 = 1;
