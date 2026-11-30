// Measured: gcsim (MIT) lauma/burst.go, her burst gives the party 18 Pale Hymn 96 frames after it starts.
// The burst and each Pale Hymn last 15 seconds.
// Each Bloom or Lunar-Bloom reaction then spends one, Moon Song's before the burst's.
// `https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/lauma`
export const BURST_ID = "lauma-burst";
export const BURST_SECONDS = 15;
export const LAUMA_PALE_HYMN_BURST_ID = "lauma-pale-hymn-burst";
export const LAUMA_PALE_HYMN_MOON_SONG_ID = "lauma-pale-hymn-moon-song";
export const MOON_SONG_DEW_ID = "lauma-moon-song-dew";
export const MOON_SONG_ICD_ID = "lauma-moon-song-icd";
export const PALE_HYMN_BURST_STACKS = 18;
export const PALE_HYMN_SECONDS = 15;
// Measured: gcsim (MIT) lauma/skill.go, each Dew Hymn of Eternal Rest spends during her burst gives the Moon Song six
// Pale Hymn, once in each burst. A Dew spent outside it waits for the burst's gain, for 15 seconds
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/lauma
export const MOON_SONG_PALE_HYMN_PER_DEW = 6;
// Constellation 1's Threads of Life: while the status her burst gives from Constellation 1 holds for 20 seconds, each
// Lunar-Bloom reaction heals the active character for 5 times Lauma's Elemental Mastery, 5 frames later, once every 1.9
// Seconds, as gcsim v2.47.2 (MIT) lauma/cons.go gives it. The Spirit Envoy's deer is not built
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/lauma/cons.go
export const CONSTELLATION_1_STATUS_ID = "lauma-constellation-1";
