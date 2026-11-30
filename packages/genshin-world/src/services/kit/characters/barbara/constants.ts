// The Melody Loop's regeneration on the character on the field as it starts and every 5 seconds after, the four heals
// The wiki's Let the Show Begin♪ notes give, as gcsim v2.47.2 (MIT) barbara/skill.go ticks it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/barbara/skill.go
export const MELODY_LOOP_TICK_INTERVAL_SECONDS = 5;
// Vitality Burst, from two constellations, cuts the skill's cooldown by 15% and gives a 15% Hydro DMG Bonus for the
// Melody Loop's duration, as the wiki's constellation page gives it, to each party member but Barbara, as the bonus of
// Gcsim v2.47.2 (MIT) barbara/cons.go does
// https://genshin-impact.fandom.com/wiki/Vitality_Burst
export const VITALITY_BURST_CONSTELLATION = 2;
export const VITALITY_BURST_COOLDOWN_MULTIPLIER = 0.85;
export const VITALITY_BURST_HYDRO_DAMAGE_BONUS = 0.15;
