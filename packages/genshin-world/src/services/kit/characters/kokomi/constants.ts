// Measured: gcsim (MIT) kokomi/skill.go, Bake-Kurage's heal lands on the active character while it stands within a
// Circle of radius 6 whose centre lies 3 metres ahead, every tick. Its 12 seconds are Kurage's Oath's duration on the
// Genshin Impact wiki (https://genshin-impact.fandom.com/wiki/Kurage%27s_Oath) and proud skill group 5432 index 3 of
// The game data dump's ProudSkillExcelConfigData.json, 12.0 seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kokomi/skill.go
export const SKILL_DURATION_SECONDS = 12;
