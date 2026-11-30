import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";

import { Element } from "#src/models/shared/Element";

// Measured: gcsim (MIT) emilie/cons.go, Constellation 2's Dendro RES cut of 30% for 10 seconds on each enemy the
// Skill's hits strike, whose damage is not zero
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/emilie/cons.go
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_2_STATUS: EnemyStatus = {
  damageTakenBonus: 0,
  id: "emilie-constellation-2",
  resistanceReduction: { [Element.Dendro]: 0.3 },
  secondsRemaining: 10,
};
// Measured: gcsim (MIT) emilie/asc.go, Ascension 4's DMG Bonus of 0.15 per 1000 total ATK, capped at 36%, on each
// Attack that strikes a Burning enemy
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/emilie/asc.go
export const ASCENSION_4 = 4;
export const ASCENSION_4_ATTACK_SHARE = 0.15;
export const ASCENSION_4_DAMAGE_BONUS_CAP = 0.36;
