// Measured: gcsim (MIT) kazuha/cons.go, from Constellation 6 each Chihayaburu or Kazuha Slash gives Kazuha an Anemo
// Infusion for 5 seconds, which infuses his normal, charged and plunging attacks
export const INFUSION_CONSTELLATION = 6;
export const INFUSION_SECONDS = 5;
// Measured: gcsim (MIT) kazuha/cons.go, from Constellation 2 the Autumn Whirlwind's field, 9 metres round where he cast
// It, checks every half second: the active member within it gains 200 Elemental Mastery for a second, and Kazuha too
// When he is off the field. Its effects do not stack, so each check restarts the one before it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kazuha/cons.go
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_2_RADIUS = 9;
export const CONSTELLATION_2_CHECK_SECONDS = 0.5;
export const CONSTELLATION_2_ELEMENTAL_MASTERY = 200;
export const CONSTELLATION_2_SECONDS = 1;
export const CONSTELLATION_2_FIELD_ID = "kazuha-autumn-whirlwind-constellation-2";
export const CONSTELLATION_2_SOURCE = "kazuha-constellation-2";
