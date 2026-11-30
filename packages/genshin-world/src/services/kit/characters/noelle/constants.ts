// Breastplate's constellations, gated on the level the save holds: I Got Your Back at 1 makes its heal certain while
// Sweeping Time is up, and To Be Cleaned at 4 explodes the shield as it ends
// https://genshin-impact.fandom.com/wiki/I_Got_Your_Back and https://genshin-impact.fandom.com/wiki/To_Be_Cleaned
export const I_GOT_YOUR_BACK_CONSTELLATION = 1;
export const TO_BE_CLEANED_CONSTELLATION = 4;
// Combat Maid, from Constellation 2: her Charged Attacks cost a fifth less stamina and deal 15% more DMG
export const COMBAT_MAID_CONSTELLATION = 2;
export const COMBAT_MAID_CHARGED_ATTACK_STAMINA_MULTIPLIER = 0.8;
export const COMBAT_MAID_CHARGED_ATTACK_DAMAGE_BONUS = 0.15;
// Must Be Spotless, from Constellation 6: Sweeping Time's ATK bonus takes an additional 50% of her DEF, and every enemy
// Noelle defeats during it adds a second to its duration, 10 seconds in all. gcsim v2.47.2 (MIT) noelle/burst.go gives
// The bonus, and takes the extension as a parameter at its full 10 seconds, not per enemy defeated
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/noelle/burst.go
export const MUST_BE_SPOTLESS_CONSTELLATION = 6;
export const MUST_BE_SPOTLESS_DEFENSE_SHARE = 0.5;
export const MUST_BE_SPOTLESS_SECONDS_PER_DEFEAT = 1;
export const MUST_BE_SPOTLESS_MAX_SECONDS = 10;
export const MUST_BE_SPOTLESS_STATUS_ID = "noelle-must-be-spotless";
export const SWEEPING_TIME_SOURCE = "noelle-sweeping-time";
// Devotion, from Ascension 1, shields the active character with 4 times Noelle's DEF for 20 seconds when a drain takes
// It under 30% HP, once every 60 seconds, as gcsim v2.47.2 (MIT) noelle/asc.go gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/noelle/asc.go
export const DEVOTION_ASCENSION = 1;
export const DEVOTION_HEALTH_SHARE = 0.3;
export const DEVOTION_DEFENSE_MULTIPLIER = 4;
export const DEVOTION_SECONDS = 20;
export const DEVOTION_COOLDOWN_SECONDS = 60;
export const DEVOTION_COOLDOWN_STATUS_ID = "noelle-devotion-cooldown";
// From Ascension 4, each fourth normal attack or charged attack that strikes an enemy cuts the skill's cooldown by a
// Second, counting each attack once on the first enemy it strikes, and a skill restarts the count, as gcsim's makeA4CB
// Does
export const ASCENSION_4 = 4;
export const ASCENSION_4_ATTACK_COUNT = 4;
export const ASCENSION_4_SKILL_COOLDOWN_REDUCTION_SECONDS = 1;
export const ASCENSION_4_COUNT_STATUS_ID = "noelle-ascension-4-count";
