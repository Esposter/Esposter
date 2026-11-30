// Constellation 4, Flowing Flame: 2s after a Searing Onslaught press, the next press in the combo deals 40% more DMG,
// For 2s. Wiki: the Flowing Flame constellation's text, as gcsim v2.47.2 (MIT) diluc/cons.go models it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/cons.go
export const CONSTELLATION_4 = 4;
export const CONSTELLATION_4_DAMAGE_BONUS = 0.4;
export const CONSTELLATION_4_SECONDS = 2;
export const CONSTELLATION_4_STATUS_ID = "diluc-constellation-4-press";

// Constellation 6, Flaming Sword, Nemesis of the Dark: after a Searing Onslaught press, the next two normal attacks
// Within six seconds deal 30% more DMG and attack 30% faster. Wiki: the constellation's text, as gcsim v2.47.2 (MIT)
// "diluc/cons.go" models it, its counter reset by each press and its buffs ending after six seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/cons.go
export const CONSTELLATION_6 = 6;
export const CONSTELLATION_6_SECONDS = 6;
export const CONSTELLATION_6_ATTACKS = 2;
export const CONSTELLATION_6_BONUS = 0.3;
export const CONSTELLATION_6_ARMED_STATUS_ID = "diluc-constellation-6-armed";
export const CONSTELLATION_6_ATTACK_STATUS_ID = "diluc-constellation-6-attack";

// Searing Ember, from Constellation 2: each damage Diluc takes raises his ATK by 10% and his ATK SPD by 5% for 10
// Seconds, up to three stacks, and one stack at most every 1.5 seconds. Gcsim v2.47.2 (MIT) diluc/cons.go gives the
// Stacks and the 10 seconds, and the 1.5 seconds is the wiki's, gcsim's interval never being set
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/cons.go
export const CONSTELLATION_2_ATTACK_BONUS_PER_STACK = 0.1;
export const CONSTELLATION_2_ATTACK_SPEED_BONUS_PER_STACK = 0.05;
export const CONSTELLATION_2_STACK_CAP = 3;
export const CONSTELLATION_2_SECONDS = 10;
export const CONSTELLATION_2_STACK_STATUS_ID = "diluc-constellation-2-stacks";
export const CONSTELLATION_2_SOURCE = "diluc-constellation-2";
