// Explosive Spark, from Ascension 1, gives Klee a 50% chance on each hit of her normal attacks and Jumpy Dumpty to
// Obtain a spark, rolled no more than once each 5 seconds. A spark lasts 30 seconds, and her next charged attack spends
// It for no stamina and 50% more Pyro DMG, as gcsim v2.47.2 (MIT) klee/asc.go and charge.go give it
export const EXPLOSIVE_SPARK_ASCENSION = 1;
export const EXPLOSIVE_SPARK_CHANCE = 0.5;
export const EXPLOSIVE_SPARK_COOLDOWN_SECONDS = 5;
export const EXPLOSIVE_SPARK_COOLDOWN_ID = "klee-explosive-spark-cooldown";
export const EXPLOSIVE_SPARK_DAMAGE_BONUS = 0.5;
export const EXPLOSIVE_SPARK_ID = "klee-explosive-spark";
export const EXPLOSIVE_SPARK_SECONDS = 30;
export const EXPLOSIVE_SPARK_SOURCE = "Explosive Spark";
// Explosive Frags, from Constellation 2, lowers the DEF of each enemy a Jumpy Dumpty mine strikes by 23.3% for 10
// Seconds, as gcsim v2.47.2 (MIT) klee/skill.go's mine callback and klee/cons.go give it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/klee/cons.go
export const EXPLOSIVE_FRAGS_CONSTELLATION = 2;
export const EXPLOSIVE_FRAGS_DEFENSE_REDUCTION = 0.233;
export const EXPLOSIVE_FRAGS_ID = "klee-explosive-frags";
export const EXPLOSIVE_FRAGS_SECONDS = 10;
