// Dark Voices' Echo's field of radius 6.5 round where it was cast, as gcsim v2.47.2 (MIT) ororon/burst.go gives it.
// From Constellation 4 its soundwaves tick on the interval gcsim's c4BurstInterval gives
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ororon/burst.go
export const FIELD_RADIUS = 6.5;
export const CONSTELLATION_4 = 4;
// Measured: gcsim v2.47.2 (MIT) ororon/cons.go, Constellation 2's 8% Electro DMG Bonus for each enemy a burst's ritual
// Or soundwave hits, up to 32%, for the burst's nine seconds from its cast. It is refreshed by the burst, not extended
// By a hit https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ororon/cons.go
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_2_STACK = 0.08;
export const CONSTELLATION_2_MAXIMUM = 0.32;
export const CONSTELLATION_2_SOURCE = "ororon-c2";
// Measured: gcsim v2.47.2 (MIT) ororon/asc.go, Ascension 4's energy: each normal attack, charged attack or plunge of
// The active character that hits an enemy while the Spirit Orb's hit has set it going gives 3 energy to the active
// Character and to Ororon, up to three times, with a second between them. The orb's hit sets it going for 15 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ororon/asc.go
export const ASCENSION_4 = 4;
export const ASCENSION_4_ENERGY = 3;
export const ASCENSION_4_MAXIMUM_TRIGGERS = 3;
export const ASCENSION_4_SECONDS = 15;
export const ASCENSION_4_INTERNAL_COOLDOWN_SECONDS = 1;
export const ASCENSION_4_STATUS_ID = "ororon-a4";
export const ASCENSION_4_COOLDOWN_STATUS_ID = "ororon-a4-icd";
