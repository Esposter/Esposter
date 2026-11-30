import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";

import { Element } from "#src/models/shared/Element";

// Let the Wind Lead, from Ascension 4, regenerates 20% of Dandelion Breeze's energy as it is used, 16 of its 80, as the
// Wiki's passive page gives it. gcsim v2.47.2 (MIT) jean/asc.go adds it at 41 frames, a frame past the activation
// https://genshin-impact.fandom.com/wiki/Let_the_Wind_Lead
export const LET_THE_WIND_LEAD_ASCENSION = 4;
export const LET_THE_WIND_LEAD_ENERGY_SHARE = 0.2;
// Constellation 4: each opponent within Dandelion Breeze's field has its Anemo RES cut by 40% for 1.2 seconds, which
// Gcsim gives at the field's start and each of its ticks, so an opponent that leaves the field keeps the cut for those
// Seconds
export const ANEMO_RESISTANCE_CONSTELLATION = 4;
const ANEMO_RESISTANCE_REDUCTION = 0.4;
const ANEMO_RESISTANCE_SECONDS = 1.2;
export const ANEMO_RESISTANCE_STATUS: EnemyStatus = {
  damageTakenBonus: 0,
  id: "jean-constellation-4",
  resistanceReduction: { [Element.Anemo]: ANEMO_RESISTANCE_REDUCTION },
  secondsRemaining: ANEMO_RESISTANCE_SECONDS,
};
// Lion's Fang, Fair Protector of Mondstadt, from six constellations, cuts the DMG the character inside Dandelion
// Breeze's field takes by 35%, and for 3 strikes or 10 seconds once she leaves it, as the wiki's constellation text
// Gives it. Constellation 6 is left unimplemented in gcsim v2.47.2 (MIT) jean/cons.go, so the wiki decides
// https://genshin-impact.fandom.com/wiki/Jean
export const LIONS_FANG_CONSTELLATION = 6;
export const LIONS_FANG_DAMAGE_REDUCTION = 0.35;
export const LIONS_FANG_AFTER_SECONDS = 10;
export const LIONS_FANG_AFTER_STRIKES = 3;
export const LIONS_FANG_FIELD_SOURCE = "jean-constellation-6-field";
// The cut after leaving is both a buff's source and a status's id, so one literal names it in both roles
export const LIONS_FANG_AFTER_ID = "jean-constellation-6-after";
