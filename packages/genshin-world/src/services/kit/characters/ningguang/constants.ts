// Measured: gcsim v2.47.2 (MIT) ningguang/skill.go, the screen standing 3 metres ahead of the body
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ningguang/skill.go
export const JADE_SCREEN_OFFSET = 3;
// Each strike fires two gems, as gcsim v2.47.2 (MIT) ningguang/attack.go does
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/ningguang/attack.go
export const STRIKE_GEM_COUNT = 2;
// Ningguang holds up to 3 Star Jades from her strikes, as the wiki's Sparkling Scatter and gcsim's attack.go give it
// https://genshin-impact.fandom.com/wiki/Sparkling_Scatter
export const STAR_JADE_MAX_COUNT = 3;
// Backup Plan, from Ascension 1, spends no stamina on a charged attack while Ningguang holds a Star Jade, as the wiki's
// Passive page and gcsim v2.47.2 (MIT) ningguang/ningguang.go give it
// https://genshin-impact.fandom.com/wiki/Backup_Plan
export const BACKUP_PLAN_ASCENSION = 1;
// Piercing Fragments, from one constellation, widens a strike's gem to gcsim's circle of 3.5, as gcsim v2.47.2 (MIT)
// "ningguang/attack.go" gives it
// https://genshin-impact.fandom.com/wiki/Piercing_Fragments
export const PIERCING_FRAGMENTS_CONSTELLATION = 1;
// Exquisite be the Jade, Outshining All Beneath, from four constellations, raises the Elemental RES of nearby
// Characters by 10%, as the wiki's constellation page gives it. No source measures the screen's box, so the active
// Member stands for "nearby" while a screen stands, as Starshatter reads it: off-field members take no enemy
// Strikes here. Each step restarts the buffs for two steps, so they lapse within two steps of the screen's end or
// Shatter
// https://genshin-impact.fandom.com/wiki/Exquisite_be_the_Jade,_Outshining_All_Beneath
export const EXQUISITE_CONSTELLATION = 4;
export const EXQUISITE_ELEMENTAL_RES_SHARE = 0.1;
export const EXQUISITE_SOURCE = "ningguang-constellation-4";
// Shock Effect, from two constellations, resets Jade Screen's cooldown as the screen shatters, at most once every 6
// Seconds, as the wiki's constellation page gives it and gcsim v2.47.2 (MIT) ningguang/screen.go counts its 360 frames
// https://genshin-impact.fandom.com/wiki/Shock_Effect
export const SHOCK_EFFECT_CONSTELLATION = 2;
export const SHOCK_EFFECT_SECONDS = 6;
// Grandeur Be the Seven Stars, from six constellations, gives Ningguang 7 Star Jades as Starshatter is cast, as the
// Wiki's Constellation page and gcsim v2.47.2 (MIT) ningguang/burst.go give it
// https://genshin-impact.fandom.com/wiki/Grandeur_Be_the_Seven_Stars
export const GRANDEUR_CONSTELLATION = 6;
export const GRANDEUR_STAR_JADE_COUNT = 7;
