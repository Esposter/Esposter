// Measured: gcsim (MIT) yunjin/burst.go, Cliffbreaker's Banner lasts 720 frames from its hitmark, with 30 stacks, each
// Normal attack hit spending one while it stands, and yunjin/zz_yunjin.dm.go gives its DEF share 0.3216 at the talent
// Level the record reads, the level of its 2.44 burst multiplier
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yunjin/burst.go
export const BANNER_SECONDS = 12;
export const BANNER_STACKS = 30;
export const BANNER_DEFENSE_SHARE = 0.3216;
export const BANNER_STATUS_ID = "yunjin-cliffbreaker-banner";
// Measured: gcsim (MIT) yunjin/asc.go, Ascension 4 adds 2.5%, 5% and 7.5% of her DEF for one to three Elemental Types
// In the party, and 11.5% for four
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yunjin/asc.go
export const ASCENSION_4 = 4;
export const ASCENSION_4_DEFENSE_SHARES = [0.025, 0.05, 0.075, 0.115];
