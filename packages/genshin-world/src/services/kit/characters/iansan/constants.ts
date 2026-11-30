// The status a Nightsoul burst by a nearby party member gives Iansan at Ascension 4, which her restore's heal reads
export const IANSAN_WARMING_UP_ID = "iansan-warming-up";
// The Kinetic Energy Scale the burst starts, which logs the movement of the field character, a point for each two
// Metres it moves in a second, as the wiki gives it. Constellation 6's extra seconds reach it through the restore's own
// Length
export const KINETIC_ENERGY_SCALE_ID = "iansan-kinetic-energy-scale";
export const METRES_PER_MOVEMENT_POINT = 2;
// Constellation 2's party ATK, as gcsim (MIT) iansan/cons.go c2Init gives it: every other member gets 30% ATK while
// Precise Movement lasts, and the burst gives Precise Movement too, as c2OnBurst does
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_2_ATTACK_PERCENT = 0.3;
export const CONSTELLATION_2_SOURCE = "iansan-constellation-2";
// Constellation 4's Surging Force, as gcsim (MIT) iansan/cons.go c4Init and c4Points give it: another member's burst,
// While her restore runs and she is off the field, gives her two stacks once per burst of hers, and each stack adds 4
// Points to a restore tick. Half the overflow of the last tick joins the points too, held as a status for the next tick
// To read
export const CONSTELLATION_4 = 4;
export const CONSTELLATION_4_GENERATED_ID = "iansan-constellation-4-generated";
export const CONSTELLATION_4_OVERFLOW_ID = "iansan-constellation-4-overflow";
export const CONSTELLATION_4_OVERFLOW_RATIO = 0.5;
export const CONSTELLATION_4_STACK_POINTS = 4;
export const CONSTELLATION_4_STACKS = 2;
export const CONSTELLATION_4_STACKS_ID = "iansan-constellation-4-stacks";
// Constellation 6's Kinetic Energy Scale and Extreme Force, as gcsim (MIT) iansan/cons.go gives them.
// The burst's restore runs 3 seconds longer, and points that overflow her maximum give the active character
// 25% DMG Bonus for 3 seconds
export const CONSTELLATION_6 = 6;
export const CONSTELLATION_6_BURST_BONUS_SECONDS = 3;
export const CONSTELLATION_6_DAMAGE_BONUS = 0.25;
export const CONSTELLATION_6_SECONDS = 3;
export const CONSTELLATION_6_SOURCE = "iansan-constellation-6";
// Ascension 1's Precise Movement, as gcsim (MIT) iansan/asc.go gives it: the Stormflight's first strike on an enemy
// Gives her 20% ATK for 15 seconds. Every strike of the Stormflight lands at its one hitmark, so giving it on each
// Strike is the same as on the first, and a strike restarts the status rather than stacking it
export const ASCENSION_1 = 1;
export const PRECISE_MOVEMENT_ID = "iansan-precise-movement";
export const PRECISE_MOVEMENT_ATTACK_PERCENT = 0.2;
export const PRECISE_MOVEMENT_SECONDS = 15;
// Ascension 1's points, as gcsim (MIT) iansan/asc.go gives them: while Precise Movement lasts, each second's restore
// Gives a point, or 4 once after she gains or consumes points on the field, which she can do again 2.8 seconds on
export const PRECISE_MOVEMENT_POINTS = 1;
export const PRECISE_MOVEMENT_ARMED_ID = "iansan-precise-movement-armed";
export const PRECISE_MOVEMENT_ARMED_POINTS = 4;
export const PRECISE_MOVEMENT_ARMING_COOLDOWN_ID = "iansan-precise-movement-arming-cooldown";
export const PRECISE_MOVEMENT_ARMING_COOLDOWN_SECONDS = 2.8;
// Ascension 4's Warming Up, as gcsim (MIT) iansan/asc.go gives it: a Nightsoul burst gives Iansan the status for 10
// Seconds, and while it lasts a restore of at least one point heals the active character for 60% of her ATK, once every
// 2.8 seconds. Her ATK is her current one, with her buffs in it
export const ASCENSION_4 = 4;
export const WARMING_UP_SECONDS = 10;
export const WARMING_UP_HEAL_ATTACK_PERCENT = 0.6;
export const WARMING_UP_ICD_ID = "iansan-warming-up-icd";
export const WARMING_UP_ICD_SECONDS = 2.8;
